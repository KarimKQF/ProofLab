/**
 * Arrêter une marche au hasard. Les 256 chemins de huit pas sont énumérés : toutes les
 * espérances affichées sont exactes. Le trait est d'autant plus épais que des chemins encore
 * en jeu l'empruntent ; un disque marque les chemins arrêtés là.
 */
import { ClippedCurve, Curve, Dot, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, si, vrai } from '../types';
import { chemins, memo, pourcent } from '../alea';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';

type Regime = 'seuils' | 'maximum' | 'passage' | 'biais';
interface Etat { regle: Regime; a: number; b: number; chemin: number }
const N = 8;
const TOUS = chemins(N);
const poids = (regle: Regime, m: readonly number[]) => {
  const p = regle === 'biais' ? 0.62 : 0.5;
  const hausses = (N + m[N]!) / 2;
  return p ** hausses * (1 - p) ** (N - hausses);
};
/** Instant d'arrêt d'un chemin ; Infinity s'il n'est pas encore arrêté à l'instant N. */
const arret = (regle: Regime, a: number, b: number, m: readonly number[]): number => {
  if (regle === 'maximum') return m.indexOf(Math.max(...m));
  const k = m.findIndex((x) => (regle === 'passage' ? x === 1 : x <= -a || x >= b));
  return k >= 0 ? k : regle === 'passage' ? Infinity : N;
};
const analyse = memo((regle: Regime, a: number, b: number) => {
  const c = TOUS.map((m) => ({ m, w: poids(regle, m), t: arret(regle, a, b, m) }));
  const moyenne = Array.from({ length: N + 1 }, (_, n) => c.reduce((s, { m, w, t }) => s + w * m[Math.min(n, t)]!, 0));
  // Pour chaque début de n pas : a-t-on déjà arrêté ? et l'accroissement moyen restant.
  let connu = true;
  let derive = 0;
  let pas = 0;
  for (let n = 0; n < N; n++) {
    const debut = new Map<number, { w: number; enJeu: number; gain: number; accr: number }>();
    c.forEach(({ m, w, t }, i) => {
      const cle = i & (2 ** n - 1);
      const g = debut.get(cle) ?? { w: 0, enJeu: 0, gain: 0, accr: 0 };
      const d = m[n + 1]! - m[n]!;
      debut.set(cle, { w: g.w + w, enJeu: g.enJeu + (t > n ? w : 0), gain: g.gain + (t > n ? w * d : 0), accr: g.accr + w * d });
    });
    for (const g of debut.values()) {
      if (g.enJeu > 1e-12 && g.w - g.enJeu > 1e-12) connu = false;
      derive = Math.max(derive, Math.abs(g.gain / g.w));
      pas = Math.max(pas, Math.abs(g.accr / g.w));
    }
  }
  const arrete = c.reduce((s, { w, t }) => s + (t <= N ? w : 0), 0);
  // E[M_τ] : le premier passage en 1 finit par arriver, et vaut toujours 1.
  const final = regle === 'passage' ? 1 : c.reduce((s, { m, w, t }) => s + w * m[t]!, 0);
  const aretes = new Map<string, number>();
  const points = new Map<string, number>();
  for (const { m, w, t } of c) {
    for (let k = 0; k < Math.min(t, N); k++) aretes.set(`${k},${m[k]},${m[k + 1]}`, (aretes.get(`${k},${m[k]},${m[k + 1]}`) ?? 0) + w);
    if (t <= N) points.set(`${t},${m[t]}`, (points.get(`${t},${m[t]}`) ?? 0) + w);
  }
  return { moyenne, connu, derive, pas, arrete, final, aretes, points };
});
const lit = (e: Etat) => analyse(e.regle, e.a, e.b);
/** Hauteur utile du dessin, selon la règle : pas de vide au-dessus ni en dessous. */
const cadre = ({ regle, a, b }: Etat): [number, number] => (regle === 'maximum' ? [-4.3, 5.7] : regle === 'passage' ? [-5.4, 2.5] : [-a - 1.35, b + 1.35]);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { regle, a, b } = etat;
  const { moyenne, aretes, points } = lit(etat);
  const m = TOUS[etat.chemin]!;
  const t = arret(regle, a, b, m);
  const fin = Math.min(t, N);
  const max = Math.max(1, ...moyenne.map(Math.abs));
  const juste = moyenne.every((v) => Math.abs(v) < 1e-9);
  const Y = cadre(etat);
  const dedans = (y: number) => y >= Y[0] && y <= Y[1];
  return (
    <div className="space-y-1">
      <Plot xDomain={[-0.35, N + 0.6]} yDomain={Y} width={620} height={258} padding={4} grid={false} ariaLabel={`Marche de huit pas. Le chemin suivi s'arrête à l'instant ${Number.isFinite(t) ? t : 'encore inconnu'}.`}>
        <Segment a={[0, 0]} b={[N, 0]} color="var(--line-strong)" width={1} />
        <Partie montre={montre} cles="chemins">
          {[...aretes].map(([cle, w]) => {
            const [k, x, y] = cle.split(',').map(Number) as [number, number, number];
            return !dedans(x) || !dedans(y) ? null : <Segment key={cle} a={[k, x]} b={[k + 1, y]} color={OBJET} width={0.8 + 9 * w} />;
          })}
        </Partie>
        <Partie montre={montre} cles="arrets">
          {[...points].map(([cle, w]) => {
            const [k, x] = cle.split(',').map(Number) as [number, number];
            return !dedans(x) ? null : <Dot key={cle} x={k} y={x} r={3 + 17 * Math.sqrt(w)} color={RESULTAT} />;
          })}
        </Partie>
        {(regle === 'seuils' || regle === 'biais') && [b, -a].map((s) => <Segment key={s} a={[0, s]} b={[N, s]} color={AIDE} width={1.6} dash="6 5" />)}
        {regle === 'passage' && <Segment a={[0, 1]} b={[N, 1]} color={AIDE} width={1.6} dash="6 5" />}
        <Partie montre={montre} cles="suivi">
          {t < N && <ClippedCurve points={m.slice(fin).map((x, i): P2 => [fin + i, x])} domain={[0, N, ...Y]} color="var(--text-3)" width={1.6} dash="3 4" />}
          <ClippedCurve points={m.slice(0, fin + 1).map((x, i): P2 => [i, x])} domain={[0, N, ...Y]} color="var(--text)" width={3} />
          {t < N && <Segment a={[fin, m[fin]!]} b={[N, m[fin]!]} color={RESULTAT} width={2.6} />}
          {dedans(m[fin]!) && <Dot x={fin} y={m[fin]!} r={6} color={t <= N ? RESULTAT : 'var(--text)'} />}
          <Label x={fin} y={Math.max(Y[0] + 0.5, m[fin]!)} dy={m[fin]! >= 0 ? -13 : 24} text={t <= N ? `τ = ${t}` : 'pas encore arrêté'} anchor={fin > 6 ? 'end' : 'middle'} size={16} halo />
        </Partie>
        {regle === 'maximum' && <Label x={N} y={-4} text="τ : l’instant du maximum" size={15} color={FAUX} anchor="end" halo />}
      </Plot>
      <Graphe x={[-0.35, N + 0.6]} y={[-1.35 * max, 1.5 * max]} hauteur={112} titre="moyenne de la marche arrêtée" gradue={[[0, 'n = 0'], [N, `n = ${N}`]]} label={`Moyenne de la marche arrêtée à l'instant 8 : ${moyenne[N]!.toFixed(3)}.`}>
        <Partie montre={montre} cles="moyenne">
          <Curve points={moyenne.map((v, n): P2 => [n, v])} color={juste ? RESULTAT : FAUX} width={2.4} />
          {moyenne.map((v, n) => <Dot key={n} x={n} y={v} r={4.5} color={juste ? RESULTAT : FAUX} />)}
          {regle === 'passage' && (
            <g>
              <Dot x={N + 0.35} y={1} r={5.5} color={FAUX} />
              <Label x={N + 0.35} y={1} dx={-12} dy={5} text="E[Mτ] = 1" anchor="end" size={15} color={FAUX} halo />
            </g>
          )}
        </Partie>
      </Graphe>
    </div>
  );
}

const mart = (e: Etat) => lit(e).derive < 1e-9;
const FUTUR = 'pour savoir si le maximum est passé, il faut connaître la suite du chemin';
const finale = (e: Etat) => `$\\mathbb E[M_\\tau]=${nb(lit(e).final, 3)}$ et $\\mathbb E[M_0]=0$`;
const TOUS_N = (e: Etat) => si(lit(e).moyenne.every((v) => Math.abs(v) < 1e-9), 'la moyenne reste nulle à chaque instant', `la moyenne passe de $0$ à $${nb(lit(e).moyenne[N]!)}$`);

export default definir<Etat>({
  titre: 'tous les chemins, et l’instant où l’on s’arrête',
  portee: 'Une marche de huit pas, tous ses chemins énumérés. Le cas « premier passage » continue au-delà de l’instant $8$ : sa limite est calculée, pas dessinée.',
  situations: [
    { id: 'seuils', nom: 'Deux seuils', etat: { regle: 'seuils', a: 2, b: 2, chemin: 58 }, voir: 'On s’arrête en touchant un seuil, ou à l’instant $8$. Les disques orange montrent où : leur moyenne est $0$.' },
    { id: 'maximum', nom: 'Au maximum', etat: { regle: 'maximum', a: 2, b: 2, chemin: 58 }, voir: 'S’arrêter au plus haut, ce serait gagner à coup sûr. Mais on ne sait qu’à la fin que c’était le maximum.' },
    { id: 'passage', nom: 'Attendre d’être à 1', etat: { regle: 'passage', a: 2, b: 1, chemin: 58 }, voir: 'On attend le temps qu’il faut pour être à $1$. À chaque instant la moyenne est $0$ ; ceux qui attendent encore sont très bas.' },
    { id: 'biais', nom: 'Jeu biaisé', etat: { regle: 'biais', a: 2, b: 2, chemin: 58 }, voir: 'On monte avec probabilité $0{,}62$ : la moyenne n’est plus constante, avec ou sans arrêt.' },
  ],
  lectures: {
    'arret-martingales.intermediaire': {
      'h-M': { montre: 'chemins', constat: (e) => si(lit(e).pas < 1e-9, 'une montée et une descente ont la même probabilité', `à chaque pas, le gain moyen est $${nb(lit(e).pas)}$`) },
      'h-tau': { montre: 'arrets suivi', constat: (e) => si(lit(e).connu, 'à chaque instant, le passé suffit pour savoir si l’on s’arrête', FUTUR) },
      'h-borne': { montre: 'arrets', constat: (e) => si(e.regle !== 'passage', '$\\tau\\le8$', `à l’instant $8$, ${pourcent(1 - lit(e).arrete)} des chemins attendent encore, et aucun entier ne borne $\\tau$`) },
      pas: { montre: 'suivi', constat: () => vrai('avant $\\tau$ on suit le chemin, ensuite on ne bouge plus') },
      mes: { montre: 'suivi', constat: (e) => si(lit(e).connu, undefined, FUTUR) },
      sortir: { montre: 'chemins', constat: (e) => si(mart(e), 'accroissement moyen nul après chaque début de chemin', `après certains débuts, l’accroissement moyen vaut $${nb(lit(e).derive)}$`) },
      mart: { montre: 'moyenne', constat: TOUS_N },
      fin: { montre: 'moyenne arrets', constat: (e) => si(Math.abs(lit(e).final) < 1e-9, finale(e), finale(e)) },
      'x-futur': { montre: 'suivi', constat: (e) => si(!lit(e).connu, 'vrai pour cette règle, qui n’est pas un temps d’arrêt', 'non : on sait à l’instant $n$ si un seuil a déjà été touché') },
      'x-fini': { montre: 'moyenne', constat: (e) => si(e.regle === 'seuils', 'vrai ici, où $\\tau\\le8$', `$\\tau$ est fini, et pourtant ${finale(e)}`) },
    },
    'arret-martingales.intermediaire:variante': {
      'h-mart': { montre: 'moyenne', constat: (e) => si(mart(e), undefined, 'la marche arrêtée n’est pas une martingale') },
      'h-fini': { montre: 'arrets', constat: (e) => vrai(e.regle === 'passage' ? `${pourcent(lit(e).arrete)} des chemins sont arrêtés à l’instant $8$ ; cette part tend vers 100 %` : '$\\tau\\le8$') },
      'h-dom': { montre: 'chemins', constat: (e) => si(e.regle !== 'passage', `$|M_{n\\wedge\\tau}|\\le${e.regle === 'maximum' ? 8 : Math.max(e.a, e.b)}$`, 'ceux qui attendent descendent aussi bas qu’ils veulent : aucune variable intégrable ne borne tout') },
      const: { montre: 'moyenne', constat: TOUS_N },
      ps: { montre: 'suivi', constat: () => vrai('une fois arrêté, le chemin ne bouge plus') },
      fin: { montre: 'moyenne', constat: (e) => si(Math.abs(lit(e).final) < 1e-9, finale(e), e.regle === 'passage' ? 'les moyennes valent toutes $0$, mais $M_\\tau=1$ sur chaque chemin' : finale(e)) },
      'x-suffit': { montre: 'moyenne', constat: (e) => si(e.regle !== 'passage', 'ici la marche arrêtée est bornée', 'chaque chemin converge vers $1$, et la moyenne reste à $0$ : ceux qui attendent, rares et très bas, compensent') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, a: e.regle === 'passage' ? 2 : 1 + Math.floor(3 * r()), b: e.regle === 'passage' ? 1 : 1 + Math.floor(3 * r()), chemin: Math.floor(256 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Chemin suivi" value={etat.chemin} min={0} max={255} step={1} format={(v) => String(v)} onChange={(chemin) => change({ ...etat, chemin })} />
      {(etat.regle === 'seuils' || etat.regle === 'biais') && (
        <>
          <Regle label="Seuil haut" value={etat.b} min={1} max={4} step={1} format={(v) => String(v)} onChange={(b) => change({ ...etat, b })} />
          <Regle label="Seuil bas" value={etat.a} min={1} max={4} step={1} format={(v) => `−${v}`} onChange={(a) => change({ ...etat, a })} />
        </>
      )}
    </>
  ),
});
