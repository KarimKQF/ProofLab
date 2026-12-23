/**
 * Browder–Minty par la méthode de Galerkin, pour A(u)(x) = a(u(x)) et V_n formé des fonctions
 * constantes sur 2^n intervalles égaux (base de Haar). Dans V_n, l'équation s'écrit a(c) =
 * moyenne de f sur chaque intervalle : on la résout exactement.
 */
import { Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai, type Constat } from '../types';
import { nb } from '../geometrie';
import { courbe, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

type Op = 'cubique' | 'palier' | 'borne' | 'saut' | 'puits';
interface Etat { a: Op; f: number; n: number }

const a = (o: Op, r: number): number =>
  o === 'cubique' ? 0.5 * r ** 3 + 0.4 * r
  : o === 'palier' ? Math.sign(r) * Math.max(0, Math.abs(r) - 1) * 1.4
  : o === 'borne' ? Math.atan(1.6 * r)
  : o === 'saut' ? (r < 0 ? r - 1 : r + 1)
  : r ** 3 - r;
/** Second membre : variable dans le cas complet, constant ailleurs. */
const second = (e: Etat, x: number): number => (e.a === 'cubique' ? e.f * Math.sin(2 * Math.PI * x) : e.f);
/** Racines réelles de a(r) = y, par balayage puis dichotomie. */
function racines(o: Op, y: number): number[] {
  const out: number[] = [];
  const N = 1200;
  const g = (r: number) => a(o, r) - y;
  for (let i = 0; i < N; i++) {
    let p = -3 + (6 * i) / N;
    let q = -3 + (6 * (i + 1)) / N;
    if (o === 'saut' && p < 0 && q >= 0) continue;
    if (Math.sign(g(p)) === Math.sign(g(q)) && g(q) !== 0) continue;
    for (let k = 0; k < 50; k++) { const m = (p + q) / 2; if (Math.sign(g(m)) === Math.sign(g(p))) p = m; else q = m; }
    out.push((p + q) / 2);
  }
  return out;
}
/** Solution de Galerkin : une valeur par intervalle ; `null` si l'équation n'a pas de solution dans V_n. */
function solution(e: Etat, n = e.n): number[] | null {
  const N = 2 ** n;
  const out: number[] = [];
  for (let k = 0; k < N; k++) {
    const m = e.a === 'cubique' ? (e.f * (Math.cos((2 * Math.PI * k) / N) - Math.cos((2 * Math.PI * (k + 1)) / N)) * N) / (2 * Math.PI) : e.f;
    if (e.a === 'palier' && Math.abs(m) < 1e-9) { out.push(k % 2 ? -1 : 1); continue; }
    const r = racines(e.a, m);
    if (!r.length) return null;
    out.push(k % 2 ? r[0]! : r.at(-1)!);
  }
  return out;
}
/** Limite faible u : a⁻¹(f) quand la convergence est forte, moyenne des deux valeurs sinon. */
function limiteFaible(e: Etat): ((x: number) => number) | null {
  if (e.a === 'borne' || e.a === 'saut') return null;
  if (e.a === 'cubique') return (x) => racines('cubique', second(e, x))[0]!;
  const s = solution(e, 1)!;
  return () => (s[0]! + s[1]!) / 2;
}
const existe = (e: Etat) => limiteFaible(e) !== null;
const bonne = (e: Etat): boolean => { const u = limiteFaible(e); return !!u && [0.1, 0.3, 0.55, 0.8].every((x) => Math.abs(a(e.a, u(x)) - second(e, x)) < 1e-6); };
/** Minty : (f − a(v))(u − v) ≥ 0 pour toute valeur v, en quelques points x. */
function minty(e: Etat): { ok: boolean; v: number; m: number } {
  const u = limiteFaible(e);
  let best = { v: 0, m: 0 };
  if (u) for (const x of [0.1, 0.3, 0.55, 0.8]) for (let i = 0; i <= 120; i++) { const v = -2.4 + (4.8 * i) / 120; const m = (second(e, x) - a(e.a, v)) * (u(x) - v); if (m < best.m) best = { v, m }; }
  return { ok: best.m > -1e-6, ...best };
}
const SANS = 'il n’y a pas de suite $u_n$';
const avec = (f: (e: Etat) => Constat) => (e: Etat): Constat => (existe(e) ? f(e) : faux(SANS));
const Y: Record<Op, [number, number]> = { cubique: [-2.6, 2.6], palier: [-2, 2], borne: [-2.1, 2.5], saut: [-3.2, 3.2], puits: [-2.2, 2.2] };

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { n } = etat;
  const s = solution(etat);
  const u = limiteFaible(etat);
  const N = 2 ** n;
  const marche: P2[] = (s ?? []).flatMap((v, k): P2[] => [[k / N, v], [(k + 1) / N, v]]);
  const [y0, y1] = Y[etat.a];
  const g = (p: number, q: number) => courbe((r) => a(etat.a, r), p, q).filter(([, y]) => y >= y0 && y <= y1);
  const juste = bonne(etat);
  return (
    <Pile>
      <Graphe x={[0, 1]} y={[-1.9, 2.3]} hauteur={168} titre={s ? `uₙ sur ${N} intervalles` : 'aucune solution dans Vₙ'} label={s ? `Solution de Galerkin sur ${N} intervalles.` : 'Pas de solution de Galerkin.'}>
        {u && <Partie montre={montre} cles="limite"><Curve points={courbe(u, 0, 1, 120)} color={juste ? RESULTAT : FAUX} width={2.4} dash={etat.a === 'cubique' ? '7 5' : undefined} /><Nom montre={montre} cle="limite" x={0.985} y={etat.a === 'cubique' ? 0.7 : 1.5} dy={0} anchor="end" text="limite faible u" color={juste ? RESULTAT : FAUX} /></Partie>}
        <Partie montre={montre} cles="suite"><Curve points={marche} color={OBJET} width={2.2} /></Partie>
      </Graphe>
      <Graphe x={[-2.4, 2.4]} y={[y0, y1]} hauteur={262} gradue={[[-2, '−2'], [-1, '−1'], [1, '1'], [2, '2']]} label="Graphe de la fonction a, niveau f et valeurs prises par la suite.">
        <Segment a={[0, y0]} b={[0, y1]} color="var(--line-strong)" width={1} />
        <Partie montre={montre} cles="graphe">
          {etat.a === 'saut' ? <><Curve points={g(-2.4, -1e-6)} color="var(--text-2)" width={2.2} /><Curve points={g(0, 2.4)} color="var(--text-2)" width={2.2} /><Segment a={[0, -1]} b={[0, 1]} color={FAUX} width={2} dash="3 5" /></> : <Curve points={g(-2.4, 2.4)} color="var(--text-2)" width={2.2} />}
          <Nom montre={montre} cle="graphe" x={-2.4} y={y1} dx={6} dy={19} text="graphe de a" color="var(--text-2)" />
        </Partie>
        <Partie montre={montre} cles="niveau">
          {etat.a === 'cubique' ? null : <Segment a={[-2.4, etat.f]} b={[2.4, etat.f]} color={AIDE} width={2} dash="7 5" />}
          {etat.a !== 'cubique' && <Nom montre={montre} cle="niveau" x={etat.a === 'saut' ? -2.4 : 2.4} y={etat.f} dx={etat.a === 'saut' ? 6 : -6} dy={-7} anchor={etat.a === 'saut' ? 'start' : 'end'} text="niveau f" color={AIDE} />}
        </Partie>
        {s && <Partie montre={montre} cles="suite">{[...new Set(s.map((v) => v.toFixed(3)))].map((k) => <Dot key={k} x={+k} y={a(etat.a, +k)} r={5} color={OBJET} />)}</Partie>}
        {u && etat.a !== 'cubique' && <Partie montre={montre} cles="limite"><Segment a={[u(0), a(etat.a, u(0))]} b={[u(0), etat.f]} color={FAUX} width={2} /><Dot x={u(0)} y={etat.f} r={7} color={juste ? RESULTAT : FAUX} /><Nom montre={montre} cle="limite" x={u(0)} y={etat.f} dx={11} dy={juste ? 24 : -8} text="(u, f)" color={juste ? RESULTAT : FAUX} /></Partie>}
      </Graphe>
    </Pile>
  );
}

const normes = (e: Etat) => { const s = solution(e)!; return Math.sqrt(s.reduce((t, v) => t + v * v, 0) / s.length); };

export default definir<Etat>({
  titre: 'l’équation $a(u(x))=f(x)$, intervalle par intervalle',
  portee: 'Ici $A(u)(x)=a(u(x))$ sur $]0,1[$, dans $L^4$ ou $L^2$ selon la croissance de $a$. Une fonction d’une variable suffit à montrer la coercivité, l’hémicontinuité et l’identification de la limite.',
  situations: [
    { id: 'complet', nom: 'Toutes les hypothèses', etat: { a: 'cubique', f: 1.5, n: 3 }, voir: 'Chaque intervalle a une seule valeur possible. En affinant, les marches rejoignent la solution.' },
    { id: 'palier', nom: 'Un palier', etat: { a: 'palier', f: 0, n: 4 }, voir: 'Sur le palier, plusieurs valeurs conviennent : la suite peut sauter de $-1$ à $1$ sans converger fortement. Sa limite faible est quand même une solution.' },
    { id: 'sans-coercivite', nom: 'Sans coercivité', etat: { a: 'borne', f: 2, n: 3 }, voir: 'Le graphe reste sous une hauteur fixe : le niveau $f=2$ n’est jamais atteint, même dans $V_n$.' },
    { id: 'saut', nom: 'Sans hémicontinuité', etat: { a: 'saut', f: 0, n: 3 }, voir: 'Le graphe saute de $-1$ à $1$ : le niveau $0$ passe dans le trou.' },
    { id: 'puits', nom: 'Sans monotonie', etat: { a: 'puits', f: 0.15, n: 4 }, voir: 'Le niveau coupe le graphe trois fois. La suite saute entre deux racines, et sa moyenne n’est pas une racine : la limite obtenue ne résout pas l’équation.' },
  ],
  lectures: {
    'browder-minty.difficile': {
      'h-V': { constat: () => vrai('$V_n$ : fonctions constantes sur $2^n$ intervalles, engendrées par la base de Haar') },
      'h-mono': { montre: 'graphe', constat: (e) => si(e.a !== 'puits', undefined, 'le graphe redescend entre deux bosses'), horsFigure: 'Pour une fonction d’une variable, continue et coercive, l’équation garde toujours une solution : la monotonie sert à reconnaître la limite. Pour que l’existence tombe aussi, il faut la dimension infinie.' },
      'h-hemi': { montre: 'graphe', constat: (e) => si(e.a !== 'saut', undefined, 'saut de $-1$ à $1$ en $0$') },
      'h-coer': { montre: 'graphe', constat: (e) => si(e.a !== 'borne', undefined, '$|a|\\le\\frac\\pi2$ : le quotient tend vers $0$') },
      'h-borne': { montre: 'graphe', constat: () => vrai() },
      'h-f': { montre: 'niveau', constat: (e) => vrai(e.a === 'cubique' ? `$f(x)=${nb(e.f)}\\sin(2\\pi x)$` : `$f=${nb(e.f)}$, constante`) },
      gal: { montre: 'suite niveau', constat: (e) => si(existe(e), `une valeur par intervalle, soit $${2 ** e.n}$ équations résolues`, `$a(c)=${nb(e.f)}$ n’a pas de solution`) },
      bound: { montre: 'suite', constat: avec((e) => vrai(`$\\|u_n\\|_{L^2}=${nb(normes(e))}$`)) },
      ext: { montre: 'suite limite', constat: avec((e) => vrai(e.a === 'cubique' ? undefined : `$u=${nb(limiteFaible(e)!(0))}$, la moyenne des deux valeurs`)) },
      chi: { montre: 'niveau', constat: avec(() => vrai('$Au_n$ est la moyenne de $f$ sur chaque intervalle')) },
      ident: { montre: 'suite niveau', constat: avec(() => vrai()) },
      mlim: { montre: 'limite graphe', constat: avec((e) => { const m = minty(e); return si(m.ok, undefined, `pour $v=${nb(m.v)}$ : $${nb(m.m)}<0$`); }) },
      hem: { montre: 'limite niveau', constat: avec((e) => si(bonne(e), undefined, `$f-Au=${nb(e.f - a(e.a, limiteFaible(e)!(0)))}\\ne0$ : il suffit de changer le signe de $w$`)) },
      ls: { montre: 'suite', constat: avec(() => vrai('la limite vaut $0$')) },
      eq: { montre: 'limite niveau', constat: avec((e) => si(bonne(e), undefined, `$Au=${nb(a(e.a, limiteFaible(e)!(0)))}$, et $f=${nb(e.f)}$`)), voir: 'Le point $(u,f)$ doit tomber sur le graphe.' },
      fin: { montre: 'graphe niveau', constat: (e) => (e.a === 'puits' ? vrai('une racine existe, mais ce n’est pas la limite trouvée') : si(existe(e), undefined, `aucune solution pour $f=${nb(e.f)}$`)) },
      'x-weak': { montre: 'limite suite', constat: (e) => (existe(e) ? si(bonne(e), 'vrai ici', `$Au_n\\rightharpoonup${nb(e.f)}$, mais $Au=${nb(a(e.a, limiteFaible(e)!(0)))}$`) : null) },
      'x-fort': { montre: 'suite', constat: (e) => (existe(e) ? si(e.a === 'cubique', 'vrai ici', 'la suite saute entre deux valeurs, sans fin') : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 1 + Math.floor(5 * r()), f: e.a === 'cubique' ? 0.8 + 1.1 * r() : e.a === 'palier' ? 0 : e.a === 'borne' ? 1.65 + 0.7 * r() : e.a === 'saut' ? -0.7 + 1.4 * r() : (r() < 0.5 ? -1 : 1) * (0.08 + 0.2 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$n$ ($2^n$ intervalles)" value={etat.n} min={1} max={6} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />
      {etat.a !== 'palier' && <Regle label={etat.a === 'cubique' ? 'Amplitude de $f$' : 'Niveau $f$'} value={etat.f} min={etat.a === 'cubique' ? 0.4 : etat.a === 'borne' ? 1.65 : etat.a === 'saut' ? -0.9 : 0.04} max={etat.a === 'cubique' ? 2 : etat.a === 'borne' ? 2.3 : etat.a === 'saut' ? 0.9 : 0.34} step={0.02} onChange={(f) => change({ ...etat, f })} />}
    </>
  ),
});
