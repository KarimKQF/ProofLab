/**
 * Inégalité maximale de Doob sur une marche de huit pas, tous chemins énumérés. Trois barres :
 * a²P(A) ≤ E[M_τ²] ≤ E[M_n²]. Contre-situation : une marche qui revient sur ses pas.
 */
import { Curve, Dot, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { chemins, memo, pourcent } from '../alea';
import { nb } from '../geometrie';
import { AIDE, FAUX, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { retour: boolean; a: number; chemin: number }
const N = 8;
const LIBRES = chemins(N);
/** Quatre pas au hasard, puis les mêmes à l'envers : fini en 0. */
const RETOURS = chemins(4).map((m) => [...m, ...m.slice(0, 4).reverse()]);
const liste = (retour: boolean) => (retour ? RETOURS : LIBRES);
const tau = (m: readonly number[], a: number) => {
  const k = m.findIndex((x) => Math.abs(x) >= a);
  return k >= 0 ? k : N;
};
const analyse = memo((retour: boolean, a: number) => {
  const l = liste(retour);
  const w = 1 / l.length;
  const PA = l.filter((m) => m.some((x) => Math.abs(x) >= a)).length * w;
  const Etau = l.reduce((s, m) => s + w * m[tau(m, a)]! ** 2, 0);
  const En = l.reduce((s, m) => s + w * m[N]! ** 2, 0);
  const union = Array.from({ length: N + 1 }, (_, k) => l.filter((m) => Math.abs(m[k]!) >= a).length * w).reduce((s, x) => s + x, 0);
  // M_k² ≤ E[M_n² | F_k], début par début ; et la même chose sur {τ = k}.
  let sous = true;
  let morceau = true;
  for (let k = 0; k <= N; k++) {
    const g = new Map<string, { s: number; n: number; x: number }>();
    let gauche = 0;
    let droite = 0;
    for (const m of l) {
      const cle = m.slice(0, k + 1).join();
      const v = g.get(cle) ?? { s: 0, n: 0, x: m[k]! ** 2 };
      g.set(cle, { s: v.s + m[N]! ** 2, n: v.n + 1, x: v.x });
      if (tau(m, a) === k) { gauche += w * m[k]! ** 2; droite += w * m[N]! ** 2; }
    }
    for (const v of g.values()) if (v.x > v.s / v.n + 1e-9) sous = false;
    if (gauche > droite + 1e-9) morceau = false;
  }
  return { PA, Etau, En, union, sous, morceau };
});
const lit = (e: Etat) => analyse(e.retour, e.a);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { retour, a } = etat;
  const l = liste(retour);
  const { PA, Etau, En } = lit(etat);
  const m = l[etat.chemin % l.length]!;
  const t = tau(m, a);
  const aretes = new Map<string, { w: number; A: number }>();
  for (const c of l) {
    const dedans = c.some((x) => Math.abs(x) >= a);
    for (let k = 0; k < N; k++) {
      const cle = `${k},${c[k]},${c[k + 1]}`;
      const v = aretes.get(cle) ?? { w: 0, A: 0 };
      aretes.set(cle, { w: v.w + 1 / l.length, A: v.A + (dedans ? 1 / l.length : 0) });
    }
  }
  const barres: [string, number, string, string][] = [
    ['a² P(A)', a * a * PA, OBJET, 'A'],
    ['E[Mτ²]', Etau, REPERE, 'tau'],
    ['E[M₈²]', En, Etau <= En + 1e-9 ? RESULTAT : FAUX, 'n'],
  ];
  const max = Math.max(...barres.map((b) => b[1]), 1);
  return (
    <div className="space-y-1">
      <Plot xDomain={[-0.35, N + 0.6]} yDomain={[-5.4, 5.4]} width={620} height={245} padding={4} grid={false} ariaLabel={`Marche de huit pas et bande de hauteur ${a} ; ${(100 * PA).toFixed(0)} % des chemins en sortent.`}>
        <Poly points={[[0, -a], [N, -a], [N, a], [0, a]]} fill={AIDE} opacity={0.1} />
        {[a, -a].map((s) => <Segment key={s} a={[0, s]} b={[N, s]} color={AIDE} width={1.6} dash="6 5" />)}
        <Label x={0} y={a} dx={4} dy={-7} text={`a = ${a}`} color={AIDE} size={15} halo />
        <Partie montre={montre} cles="chemins A">
          {[...aretes].map(([cle, v]) => {
            const [k, x, y] = cle.split(',').map(Number) as [number, number, number];
            return Math.max(Math.abs(x), Math.abs(y)) > 5 ? null : <Segment key={cle} a={[k, x]} b={[k + 1, y]} color={v.A > 0.5 * v.w ? OBJET : 'var(--line-strong)'} width={0.8 + 8 * v.w} />;
          })}
        </Partie>
        <Partie montre={montre} cles="tau">
          <Curve points={m.map((x, i): P2 => [i, x])} color="var(--text)" width={3} />
          <Dot x={t} y={m[t]!} r={7} color={REPERE} />
          <Label x={t} y={m[t]!} dy={m[t]! >= 0 ? -13 : 25} text={`τ = ${t}`} size={16} color={REPERE} anchor={t > 6 ? 'end' : 'middle'} halo />
        </Partie>
      </Plot>
      <Plot xDomain={[0, 10]} yDomain={[0, 3]} width={620} height={112} padding={4} grid={false} ariaLabel={barres.map((b) => `${b[0]} = ${b[1].toFixed(2)}`).join(', ')}>
        {barres.map(([nom, v, color, cle], i) => (
          <Partie key={nom} montre={montre} cles={`barres ${cle}`}>
            <Label x={1.75} y={2.32 - i} text={nom} anchor="end" size={16} color={color} />
            <Poly points={[[2, 2.2 - i], [2 + (6.6 * v) / max, 2.2 - i], [2 + (6.6 * v) / max, 2.75 - i], [2, 2.75 - i]]} fill={color} stroke={color} width={1} opacity={0.55} />
            <Label x={2.12 + (6.6 * v) / max} y={2.32 - i} text={v.toFixed(2).replace('.', ',')} size={16} />
          </Partie>
        ))}
      </Plot>
    </div>
  );
}

const REV = 'la marche revient sur ses pas : sa valeur finale est $0$';
export default definir<Etat>({
  titre: 'sortir de la bande',
  portee: 'Une marche de huit pas, tous ses chemins énumérés ; une seule loi, donc un exemple et non une preuve.',
  situations: [
    { id: 'marche', nom: 'Marche équilibrée', etat: { retour: false, a: 3, chemin: 91 }, voir: 'En bleu, les chemins qui sortent de la bande. Les trois barres sont rangées dans l’ordre de la preuve.' },
    { id: 'retour', nom: 'Une marche qui revient', etat: { retour: true, a: 3, chemin: 7 }, voir: 'Les quatre derniers pas défont les quatre premiers. On sort de la bande, mais la valeur finale ne s’en souvient pas.' },
  ],
  lectures: {
    'arret-martingales.difficile': {
      'h-M': { montre: 'chemins', constat: (e) => si(!e.retour, `$\\mathbb E[M_8^2]=${nb(lit(e).En)}$`, REV) },
      'def-tau': { montre: 'tau A', constat: (e) => vrai(`${pourcent(lit(e).PA, 1)} des chemins sont dans $A$`) },
      sous: { montre: 'chemins', constat: (e) => si(lit(e).sous, 'vérifié après chaque début de chemin', REV) },
      evt: { montre: 'tau', constat: () => vrai('le passé suffit pour savoir si l’on sort à l’instant $k$') },
      morceau: { montre: 'tau n', constat: (e) => si(lit(e).morceau, 'vérifié pour $k=0,\\dots,8$', REV) },
      somme: { montre: 'barres tau n', constat: (e) => si(lit(e).Etau <= lit(e).En + 1e-9, `$${nb(lit(e).Etau)}\\le${nb(lit(e).En)}$`, `$${nb(lit(e).Etau)}>${nb(lit(e).En)}$`) },
      seuil: { montre: 'tau A', constat: (e) => vrai(`à la sortie, $M_\\tau^2\\ge${e.a * e.a}$`) },
      fin: { montre: 'barres A n', constat: (e) => { const x = lit(e); const g = e.a * e.a * x.PA; return si(g <= x.Etau + 1e-9 && x.Etau <= x.En + 1e-9, `$${nb(g)}\\le${nb(x.Etau)}\\le${nb(x.En)}$`, `$a^2\\mathbb P(A)=${nb(g)}$, plus grand que $\\mathbb E[M_8^2]=${nb(x.En)}$`); } },
      'x-union': { montre: 'chemins', constat: (e) => si(lit(e).union <= lit(e).En / e.a ** 2 + 1e-9, undefined, `$\\sum_k\\mathbb P(|M_k|\\ge${e.a})=${nb(lit(e).union)}$, plus grand que $\\frac{\\mathbb E[M_8^2]}{a^2}=${nb(lit(e).En / e.a ** 2)}$`) },
      'x-egal': { montre: 'barres tau n', constat: (e) => si(Math.abs(lit(e).Etau - lit(e).En) < 1e-9, undefined, `$${nb(lit(e).Etau)}\\ne${nb(lit(e).En)}$ : $M^2$ monte en moyenne`) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, a: 2 + Math.floor((e.retour ? 3 : 4) * r()), chemin: Math.floor((e.retour ? 16 : 256) * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Seuil $a$" value={etat.a} min={1} max={etat.retour ? 4 : 5} step={1} format={(v) => String(v)} onChange={(a) => change({ ...etat, a })} />
      <Regle label="Chemin suivi" value={etat.chemin} min={0} max={etat.retour ? 15 : 255} step={1} format={(v) => String(v)} onChange={(chemin) => change({ ...etat, chemin })} />
    </>
  ),
});
