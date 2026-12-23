/**
 * Lemme de Grönwall : y sous z = a + ∫by, z sous a·exp(B). Dans le cas normal, y = k·z avec
 * 0 < k ≤ 1 et z = a·exp(∫bk), si bien que l'hypothèse intégrale est vérifiée exactement. Les
 * autres situations sont les contre-exemples de l'énoncé, avec leurs formules.
 */
import { Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai, type Constat } from '../types';
import { nb } from '../geometrie';
import { memo } from '../alea';
import { Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'normal' | 'nul' | 'negatif' | 'singulier' | 'explose';
interface Etat { cas: Cas; force: number; t: number }
const N = 500;
interface Table { y: number[]; z: number[]; B: number[]; b: number[]; pente: number }
const table = memo((cas: Cas, force: number): Table => {
  const ts = Array.from({ length: N + 1 }, (_, i) => i / N);
  if (cas === 'negatif') return { y: ts.map((t) => 0.75 * t * t), z: ts.map((t) => 1 - 0.25 * t ** 3), B: ts.map((t) => -t), b: ts.map(() => -1), pente: 0 };
  if (cas === 'singulier') return { y: ts, z: ts, B: ts.map((t) => (t ? Infinity : 0)), b: ts.map((t) => (t ? 1 / t : Infinity)), pente: 0 };
  if (cas === 'explose') return { y: ts.map((t) => (t ? 1 / t : 0)), z: ts.map((t) => (t ? Infinity : 0)), B: ts, b: ts.map(() => 1), pente: 0 };
  if (cas === 'nul') return { y: ts.map(() => 0), z: ts.map(() => 0), B: ts.map((t) => force * t), b: ts.map(() => force), pente: 0 };
  const b = (t: number) => force * (1 + 0.55 * Math.sin(5 * t));
  const k = (t: number) => 0.72 + 0.26 * Math.sin(13 * t + 0.6);
  const y = [0.5 * k(0)];
  const z = [0.5];
  const B = [0];
  let pente = -Infinity;
  for (let i = 1; i <= N; i++) {
    const m = (i - 0.5) / N;
    B.push(B[i - 1]! + b(m) / N);
    z.push(z[i - 1]! * Math.exp((b(m) * k(m)) / N));
    y.push(k(i / N) * z[i]!);
    pente = Math.max(pente, (y[i]! - y[i - 1]!) * N - b(m) * y[i - 1]!);
  }
  return { y, z, B, b: ts.map(b), pente };
});
const lit = (e: Etat) => { const T = table(e.cas, e.force); const i = Math.round(e.t * N); return { y: T.y[i]!, z: T.z[i]!, B: T.B[i]!, b: T.b[i]!, pente: T.pente }; };
const premier = (e: Etat) => (e.cas === 'normal' ? 0.5 : e.cas === 'negatif' ? 1 : 0);
const SING = (e: Etat) => e.cas === 'singulier' || e.cas === 'explose';

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, t } = etat;
  const T = table(cas, etat.force);
  const a = premier(etat);
  const majorant = T.B.map((B) => (Number.isFinite(B) ? a * Math.exp(B) : NaN));
  const max = cas === 'explose' ? 6 : Math.max(1.1, ...majorant.filter(Number.isFinite), ...T.y) * 1.14;
  const trace = (v: readonly number[]): P2[] => v.map((x, i): P2 => [i / N, x]).filter(([, x]) => Number.isFinite(x) && x <= max && x >= 0);
  const v = lit(etat);
  const Z = T.z.map((z, i) => z * Math.exp(-T.B[i]!)).map((x) => (Number.isFinite(x) ? x : NaN));
  const juste = cas === 'normal' || cas === 'nul';
  const zmax = Math.max(1.3 * (a || 1), ...Z.filter(Number.isFinite)) * 1.12;
  const bout = (s: readonly number[]) => s[N]!;
  /** De combien écarter les noms de y et z au bout des courbes, pour qu'ils ne se touchent pas. */
  const pousse = Math.max(0, (20 - ((bout(T.z) - bout(T.y)) / (1.1 * max)) * 254) / 2);
  return (
    <Pile>
      <Graphe x={[0, 1.13]} y={[-0.1 * max, max]} hauteur={262} gradue={[[0, '0'], [t, 't'], [1, 'T']]} label={`y(t) = ${v.y.toFixed(2)}, z(t) = ${v.z.toFixed(2)}.`}>
        <Segment a={[t, 0]} b={[t, max * 0.94]} color="var(--line-strong)" width={1.2} dash="4 4" />
        <Partie montre={montre} cles="majorant"><Curve points={trace(majorant)} color={juste ? RESULTAT : FAUX} width={2.6} dash="8 5" />{Number.isFinite(bout(majorant)) && a > 0 && <Nom montre={montre} cle="majorant" x={1} y={bout(majorant)} dx={7} dy={bout(majorant) - bout(T.z) < 0.07 * max && juste ? -4 : 5} text="a·eᴮ" color={juste ? RESULTAT : FAUX} />}</Partie>
        <Partie montre={montre} cles="z"><Curve points={trace(T.z)} color={AIDE} width={2.4} />{Number.isFinite(bout(T.z)) && <Nom montre={montre} cle="z" x={1} y={bout(T.z)} dx={7} dy={cas === 'nul' ? -7 : cas === 'singulier' ? -8 : juste || cas === 'negatif' ? 5 - pousse : 7} text={cas === 'nul' ? 'y = z' : 'z'} color={AIDE} size={18} />}</Partie>
        <Partie montre={montre} cles="y"><Curve points={cas === 'explose' ? trace(T.y).slice(1) : trace(T.y)} color={OBJET} width={2.6} />{cas === 'explose' && <Dot x={0} y={0} r={5} color={OBJET} />}{cas !== 'nul' && <Nom montre={montre} cle="y" x={cas === 'explose' ? 0.24 : 1} y={cas === 'explose' ? 4.6 : bout(T.y)} dx={cas === 'explose' ? 6 : 7} dy={cas === 'singulier' ? 14 : juste || cas === 'negatif' ? 5 + pousse : 10} text="y" color={OBJET} size={18} />}{v.y <= max && <Dot x={t} y={v.y} r={5} color={OBJET} />}</Partie>
        {cas === 'nul' && <Nom montre={montre} cle="z y" x={0.5} y={0.5 * max} anchor="middle" text="y = z = 0 : log z n’existe pas" color="var(--text-2)" />}
        {cas === 'explose' && <Nom montre={montre} cle="z" x={1.1} y={5.4} anchor="end" text="∫ y = +∞ : z est infinie" color={FAUX} />}
      </Graphe>
      <Graphe x={[0, 1.13]} y={[-0.08 * zmax, zmax]} hauteur={132} titre={SING(etat) ? 'Z n’est pas définie' : 'Z = z·e⁻ᴮ'} label="Fonction Z, qui doit descendre à partir de a.">
        {!SING(etat) && <Partie montre={montre} cles="Z">
          <Segment a={[0, a]} b={[1, a]} color="var(--line-strong)" width={1.2} dash="4 4" />
          <Curve points={Z.map((x, i): P2 => [i / N, x])} color={juste ? REPERE : FAUX} width={2.4} />
          <Dot x={t} y={Z[Math.round(t * N)]!} r={5} color={juste ? REPERE : FAUX} />
          <Nom montre={montre} cle="Z" x={1} y={a} dx={7} dy={5} text="a" color="var(--text-2)" />
        </Partie>}
      </Graphe>
    </Pile>
  );
}

const INFINI = 'il faudrait $B$ et $z$ finies';
const casse = (e: Etat, m: string): Constat | null => (SING(e) ? faux(m) : null);

export default definir<Etat>({
  titre: '$y$ sous $z$, et $z$ sous l’exponentielle',
  portee: 'Durée $T=1$. Les courbes viennent de formules, les intégrales sont calculées sur $500$ pas.',
  situations: [
    { id: 'normal', nom: 'Toutes les hypothèses', etat: { cas: 'normal', force: 1.5, t: 0.7 }, voir: '$y$ ondule sous $z$, et $z$ reste sous $a\\,e^{B}$. En bas, $Z$ descend à partir de $a$ : c’est tout l’argument.' },
    { id: 'a-nul', nom: '$a=0$', etat: { cas: 'nul', force: 1.5, t: 0.7 }, voir: 'Tout est nul : la conclusion est vraie, mais $\\log z$ n’a pas de sens. La voie du logarithme doit passer par $\\varepsilon>0$.' },
    { id: 'b-negatif', nom: '$b<0$', etat: { cas: 'negatif', force: 1, t: 1 }, voir: 'Avec $b=-1$, $Z$ monte au lieu de descendre. En $t=1$, $y=0{,}75$ dépasse $e^{-1}\\approx0{,}37$.' },
    { id: 'b-non-integrable', nom: '$b=1/t$', etat: { cas: 'singulier', force: 1, t: 0.6 }, voir: '$b$ n’est pas intégrable en $0$ : $B$ vaut $+\\infty$. Avec $a=0$ et $y(t)=t$, l’hypothèse est vraie et $y$ n’est pas nulle.' },
    { id: 'y-explose', nom: '$y$ non continue', etat: { cas: 'explose', force: 1, t: 0.4 }, voir: '$y(t)=1/t$ : l’intégrale de $y$ est infinie, l’hypothèse ne dit donc plus rien.' },
  ],
  lectures: {
    'gronwall.intermediaire': {
      'h-y': { montre: 'y', constat: (e) => si(e.cas !== 'explose', undefined, '$y$ n’est pas continue en $0$') },
      'h-a': { montre: 'majorant', constat: (e) => vrai(`$a=${nb(premier(e))}$`) },
      'h-b1': { constat: (e) => si(e.cas !== 'singulier', `$\\int_0^Tb=${nb(table(e.cas, e.force).B[N]!)}$`, '$\\int_0^t\\frac{ds}s=+\\infty$') },
      'h-b2': { constat: (e) => si(e.cas !== 'negatif', `$b(t)=${nb(lit(e).b)}$ pour $t=${nb(e.t)}$`, '$b=-1$') },
      'h-ineg': { montre: 'y z', constat: (e) => vrai(e.cas === 'explose' ? 'le second membre est infini : c’est vrai, mais vide' : `en $t=${nb(e.t)}$ : $${nb(lit(e).y)}\\le${nb(lit(e).z)}$`) },
      'd-z': { montre: 'z', constat: (e) => (SING(e) ? null : vrai(`$z(t)=${nb(lit(e).z)}$ et $B(t)=${nb(lit(e).B)}$`)), voir: '$z$ est le second membre : $a$ plus l’intégrale de $by$ depuis $0$.' },
      'z-ac': { montre: 'z', constat: (e) => casse(e, INFINI) ?? vrai() },
      'y-le-z': { montre: 'y z', constat: (e) => vrai(SING(e) ? undefined : `$${nb(lit(e).y)}\\le${nb(lit(e).z)}$`) },
      'Z-prime': { montre: 'Z', constat: (e) => casse(e, '$Z$ n’est pas définie') ?? vrai() },
      'Z-neg': { montre: 'Z', constat: (e) => casse(e, '$Z$ n’est pas définie') ?? si(e.cas !== 'negatif', undefined, '$Z$ monte : $b$ et $y-z$ sont négatifs tous les deux') },
      'Z-decr': { montre: 'Z', constat: (e) => casse(e, '$Z$ n’est pas définie') ?? (() => { const v = lit(e); const Z = v.z * Math.exp(-v.B); return si(e.cas !== 'negatif', `$Z(t)=${nb(Z)}\\le${nb(premier(e))}$`, `$Z(1)=${nb(0.75 * Math.E)}>1$`); })() },
      'l-pos': { montre: 'majorant', constat: (e) => (premier(e) > 0 ? vrai(`$a=${nb(premier(e))}$`) : null) },
      'l-log': { montre: 'z majorant', constat: (e) => casse(e, INFINI) ?? (e.cas === 'nul' ? vrai('la ligne ne parle que de $a>0$') : si(e.cas !== 'negatif', `$${nb(lit(e).z)}\\le${nb(premier(e) * Math.exp(lit(e).B))}$`, `en $t=1$ : $z=0{,}75$ et $a\\,e^{B}=${nb(Math.exp(-1))}$`)) },
      'l-cas': { montre: 'z majorant', constat: (e) => casse(e, 'le majorant $0\\cdot(+\\infty)$ n’a pas de sens') ?? si(e.cas !== 'negatif', `$${nb(lit(e).z)}\\le${nb(premier(e) * Math.exp(lit(e).B))}$`, `en $t=1$ : $0{,}75>${nb(Math.exp(-1))}$`) },
      fin: { montre: 'y majorant', constat: (e) => (e.cas === 'singulier' ? faux('$a=0$ et $\\int_0^tb=+\\infty$ : le majorant n’a pas de sens, et $y\\ne0$') : e.cas === 'explose' ? faux('le majorant vaut $0$, et $y(t)=1/t$') : si(e.cas !== 'negatif', `$${nb(lit(e).y)}\\le${nb(premier(e) * Math.exp(lit(e).B))}$`, `$y(1)=0{,}75>e^{-1}=${nb(Math.exp(-1))}$`)) },
      'x-log-0': { montre: 'z', constat: (e) => (e.cas === 'nul' ? faux('$z=0$ partout : $\\log z$ n’est défini nulle part') : null) },
      'x-deriv': { montre: 'y', constat: (e) => (e.cas === 'normal' ? si(table(e.cas, e.force).pente <= 0, undefined, `$y'$ dépasse $by$ de $${nb(table(e.cas, e.force).pente, 1)}$ à un endroit : l’hypothèse ne contrôle pas la pente de $y$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, force: e.cas === 'normal' || e.cas === 'nul' ? 0.6 + 1.6 * r() : 1, t: 0.1 + 0.88 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Instant $t$" value={etat.t} min={0.02} max={1} step={0.02} onChange={(t) => change({ ...etat, t })} />
      {(etat.cas === 'normal' || etat.cas === 'nul') && <Regle label="Taille de $b$" value={etat.force} min={0.3} max={2.4} step={0.1} onChange={(force) => change({ ...etat, force })} />}
    </>
  ),
});
