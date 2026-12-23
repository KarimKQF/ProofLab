/**
 * Variation totale : V_n = Σ|Δ_i| au niveau n. En échelle logarithmique, Q reste près de 1, le
 * plus grand accroissement descend, donc V doit monter, puisque Q ≤ max|Δ|·V.
 */
import { Curve, Dot, Label, Segment, usePlot, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { brownien, memo } from '../alea';
import { ecarter, nb } from '../geometrie';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { brownien: boolean; niveau: number; graine: number }
const FIN = 12;
const trajet = memo((b: boolean, graine: number): number[] => (b ? brownien(graine, FIN) : Array.from({ length: 2 ** FIN + 1 }, (_, i) => 0.95 * Math.sin((5 * i) / 2 ** FIN))));
interface Mesure { V: number; Q: number; max: number }
const mesures = memo((b: boolean, graine: number): Mesure[] => {
  const x = trajet(b, graine);
  return Array.from({ length: FIN + 1 }, (_, n) => {
    const pas = 2 ** (FIN - n);
    let V = 0;
    let Q = 0;
    let max = 0;
    for (let i = 0; i < 2 ** n; i++) {
      const d = Math.abs(x[(i + 1) * pas]! - x[i * pas]!);
      V += d;
      Q += d * d;
      max = Math.max(max, d);
    }
    return { V, Q, max };
  });
});
const lit = (e: Etat) => mesures(e.brownien, e.graine);
const log = (v: number) => Math.log2(Math.max(v, 1e-9));

type Ligne = [nom: string, points: P2[], couleur: string, cle: string];
/** Au bout de chaque courbe, son nom : deux courbes proches ne superposent pas les leurs. */
function Noms({ lignes, montre }: { lignes: Ligne[]; montre: ReadonlySet<string> }) {
  const { sy, texte } = usePlot();
  const bouts = lignes.filter(([, pts]) => pts.length > 0).map(([nom, pts, color, cle]) => ({ nom, color, cle, bout: pts.at(-1)! }));
  const h = bouts.map(({ bout }) => sy(bout[1]));
  const places = ecarter(h, 19 * texte);
  return bouts.map(({ nom, color, cle, bout }, i) => (
    <Partie key={nom} montre={montre} cles={cle}><Label x={bout[0]} y={bout[1]} dx={9} dy={5 + (places[i]! - h[i]!) / texte} text={nom} size={16} color={color} halo /></Partie>
  ));
}

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { niveau } = etat;
  const x = trajet(etat.brownien, etat.graine);
  const amp = Math.max(0.6, ...x.map(Math.abs)) * 1.12;
  const pas = 2 ** (FIN - niveau);
  const l = lit(etat);
  const serie = (f: (m: Mesure) => number): P2[] => l.slice(0, niveau + 1).map((m, n): P2 => [n, log(f(m))]).filter(([, y]) => y > -8);
  const lignes: Ligne[] = [
    ['Vₙ', serie((m) => m.V), etat.brownien ? RESULTAT : FAUX, 'V'],
    ['Qₙ', serie((m) => m.Q), REPERE, 'Q'],
    ['max |Δᵢ|', serie((m) => m.max), AIDE, 'max'],
  ];
  return (
    <div className="space-y-1">
      <Graphe x={[-0.02, 1.02]} y={[-amp, 1.4 * amp]} hauteur={178} label={`Trajectoire et ligne brisée à ${2 ** niveau} segments.`}>
        <Partie montre={montre} cles="trajet"><Curve points={x.filter((_, i) => i % 4 === 0).map((v, i): P2 => [(4 * i) / 2 ** FIN, v])} color={OBJET} width={1.2} /></Partie>
        <Partie montre={montre} cles="V max"><Curve points={Array.from({ length: 2 ** niveau + 1 }, (_, i): P2 => [i / 2 ** niveau, x[i * pas]!])} color={etat.brownien ? RESULTAT : FAUX} width={2} /></Partie>
        <Label x={0} y={1.4 * amp} dx={6} dy={18} text={`${2 ** niveau} segments, longueur verticale ${l[niveau]!.V.toFixed(1).replace('.', ',')}`} size={15} color="var(--text-2)" halo />
      </Graphe>
      <Graphe x={[-1.25, FIN + 2.4]} y={[-8, 8]} hauteur={214} gradue={[[0, 'n = 0'], [4, '4'], [8, '8'], [12, '12']]} base={-8} label={`Au niveau ${niveau}, variation ${l[niveau]!.V.toFixed(2)}, somme des carrés ${l[niveau]!.Q.toFixed(2)}.`}>
        <Label x={1} y={8} dy={18} text="échelle logarithmique" size={15} color="var(--text-2)" />
        {[-5, 0, 5].map((v) => <Segment key={v} a={[0, v]} b={[FIN, v]} color="var(--line)" width={1} />)}
        <Label x={-0.12} y={5} dy={5} text="32" anchor="end" size={14} color="var(--text-2)" />
        <Label x={-0.12} y={0} dy={5} text="1" anchor="end" size={14} color="var(--text-2)" halo />
        <Label x={-0.12} y={-5} dy={5} text="1/32" anchor="end" size={14} color="var(--text-2)" />
        {lignes.map(([nom, pts, color, cle]) => (
          <Partie key={nom} montre={montre} cles={cle}>
            <Curve points={pts} color={color} width={2.4} />
            {pts.map(([n, y]) => <Dot key={n} x={n} y={y} r={3.6} color={color} />)}
          </Partie>
        ))}
        <Noms lignes={lignes} montre={montre} />
      </Graphe>
    </div>
  );
}

const LISSE = 'une courbe lisse et fixée d’avance';
export default definir<Etat>({
  titre: 'une longueur qui ne se stabilise pas',
  portee: 'Durée $T=1$, douze niveaux de découpage. Une limite se devine sur la figure, elle ne se voit pas.',
  situations: [
    { id: 'brownien', nom: 'Mouvement brownien', etat: { brownien: true, niveau: 8, graine: 4 }, voir: '$Q_n$ reste près de $1$ et le plus grand accroissement tend vers $0$ : il faut que $V_n$ monte sans fin.' },
    { id: 'lisse', nom: 'Courbe lisse', etat: { brownien: false, niveau: 8, graine: 4 }, voir: 'Ici $Q_n$ tend vers $0$ aussi vite que le plus grand accroissement : $V_n$ se stabilise.' },
  ],
  lectures: {
    'variation-brownienne.difficile': {
      'h-loi': { montre: 'trajet', constat: (e) => si(e.brownien, undefined, LISSE) },
      'h-cont': { montre: 'trajet', constat: () => vrai() },
      def: { montre: 'V', constat: (e) => vrai(`$${2 ** e.niveau}$ intervalles égaux`) },
      var: { montre: 'Q', constat: (e) => si(e.brownien, `$2\\cdot2^{-n}=${nb(2 * 2 ** -e.niveau, 4)}$ pour $n=${e.niveau}$`, `ici $(Q_n-1)^2=${nb((lit(e)[e.niveau]!.Q - 1) ** 2, 3)}$, sans aléa`) },
      serie: { montre: 'Q', constat: (e) => si(e.brownien, 'la série des $2\\cdot2^{-n}$ vaut $4$', 'le terme général tend vers $1$ : la série diverge') },
      ps: { montre: 'Q', constat: (e) => si(e.brownien, `$Q_8=${nb(lit(e)[8]!.Q)}$, $Q_{12}=${nb(lit(e)[12]!.Q)}$`, `$Q_{12}=${nb(lit(e)[12]!.Q, 4)}$ : la limite est $0$`) },
      maj: { montre: 'Q max V', constat: (e) => { const m = lit(e)[e.niveau]!; return vrai(`$${nb(m.Q, 3)}\\le${nb(m.max, 3)}\\times${nb(m.V)}=${nb(m.max * m.V, 3)}$`); } },
      cont: { montre: 'max', constat: (e) => vrai(`plus grand accroissement : $${nb(lit(e)[4]!.max, 3)}$ pour $n=4$, $${nb(lit(e)[12]!.max, 3)}$ pour $n=12$`) },
      fin: { montre: 'V', constat: (e) => si(e.brownien, `$V_4=${nb(lit(e)[4]!.V, 1)}$, $V_8=${nb(lit(e)[8]!.V, 1)}$, $V_{12}=${nb(lit(e)[12]!.V, 1)}$`, `$V_8=${nb(lit(e)[8]!.V, 3)}$ et $V_{12}=${nb(lit(e)[12]!.V, 3)}$ : la longueur se stabilise`) },
      'x-L2': { horsFigure: 'C’est un énoncé sur toutes les suites, pas sur celle-ci. Contre-exemple : l’indicatrice d’un intervalle de longueur $\\frac1k$ qui balaie $[0,1]$ sans fin. Elle tend vers $0$ dans $L^2$, mais repasse une infinité de fois en chaque point.' },
      'x-stieltjes': { montre: 'V', constat: (e) => (e.brownien ? faux(`la variation vaut déjà $${nb(lit(e)[12]!.V, 1)}$ au niveau $12$ et n’a pas de borne : la définition de Stieltjes ne s’applique pas`) : vrai('vrai pour cette courbe, dont la variation est finie')) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, niveau: 3 + Math.floor(9 * r()), graine: Math.floor(1000 * r()) }),
  Reglages: ({ etat, change }) => <Regle label="Niveau $n$ du découpage" value={etat.niveau} min={0} max={FIN} step={1} format={(v) => String(v)} onChange={(niveau) => change({ ...etat, niveau })} />,
});
