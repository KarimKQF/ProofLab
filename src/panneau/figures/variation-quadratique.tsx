/**
 * Somme des carrés des accroissements. En haut la trajectoire et son découpage, en bas la
 * somme cumulée Q devant la diagonale : pour un brownien, l'escalier s'y colle.
 */
import { Curve, Dot, Label, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { brownien, memo } from '../alea';
import { nb } from '../geometrie';
import { FAUX, Graphe, GRIS, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'brownien' | 'lisse' | 'racine';
interface Etat { cas: Cas; niveau: number; graine: number }
const FIN = 10;
/** Trajectoire aux 2^10 + 1 points. */
const trajet = memo((cas: Cas, graine: number): number[] => {
  if (cas === 'brownien') return brownien(graine, FIN);
  if (cas === 'lisse') return Array.from({ length: 2 ** FIN + 1 }, (_, i) => 0.95 * Math.sin((5 * i) / 2 ** FIN));
  const g = brownien(graine, 0)[1]!;
  const s = Math.sign(g) * Math.max(0.5, Math.min(1.5, Math.abs(g)));
  return Array.from({ length: 2 ** FIN + 1 }, (_, i) => s * Math.sqrt(i / 2 ** FIN));
});
const points = (e: Etat): P2[] => {
  const x = trajet(e.cas, e.graine);
  const n = 2 ** e.niveau;
  return Array.from({ length: n + 1 }, (_, i): P2 => [i / n, x[(i * 2 ** FIN) / n]!]);
};
const cumul = (e: Etat): P2[] => {
  const p = points(e);
  let q = 0;
  return p.map(([t, x], i): P2 => {
    if (i) q += (x - p[i - 1]![1]) ** 2;
    return [t, q];
  });
};
const Q = (e: Etat) => cumul(e).at(-1)![1];
/** E[Q] et Var(Q), exactes : brownien (T = 1), fonction fixée, ou √t·G avec G de loi N(0,1). */
const attendu = (e: Etat): { m: number; v: number } => {
  const n = 2 ** e.niveau;
  if (e.cas === 'brownien') return { m: 1, v: 2 / n };
  if (e.cas === 'lisse') return { m: Q(e), v: 0 };
  const c = Array.from({ length: n }, (_, i) => (Math.sqrt((i + 1) / n) - Math.sqrt(i / n)) ** 2).reduce((s, x) => s + x, 0);
  return { m: c, v: 2 * c * c };
};

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const p = points(etat);
  const q = cumul(etat);
  const fin = q.at(-1)![1];
  const x = trajet(etat.cas, etat.graine);
  const amp = Math.max(0.6, ...x.map(Math.abs)) * 1.12;
  const haut = Math.max(1.25, fin * 1.12);
  const color = etat.cas === 'brownien' ? RESULTAT : FAUX;
  const escalier = q.flatMap(([t, v], i): P2[] => (i ? [[t, q[i - 1]![1]], [t, v]] : [[t, v]]));
  return (
    <div className="space-y-1">
      <Graphe x={[-0.02, 1.02]} y={[-amp, 1.4 * amp]} hauteur={186} label={`Trajectoire coupée en ${2 ** etat.niveau} morceaux.`}>
        <Partie montre={montre} cles="trajet"><Curve points={x.filter((_, i) => i % 2 === 0).map((v, i): P2 => [(2 * i) / 2 ** FIN, v])} color={OBJET} width={1.3} /></Partie>
        <Partie montre={montre} cles="accroissements">
          {etat.niveau <= 6 && p.slice(1).map(([t, v], i) => <Segment key={i} a={[t, p[i]![1]]} b={[t, v]} color={REPERE} width={etat.niveau < 5 ? 3 : 1.6} />)}
          {etat.niveau <= 6 && p.slice(1).map(([t], i) => <Segment key={i} a={[p[i]![0], p[i]![1]]} b={[t, p[i]![1]]} color="var(--text-3)" width={1} dash="2 3" />)}
          {etat.niveau <= 6 && p.map(([t, v], i) => <Dot key={i} x={t} y={v} r={etat.niveau < 5 ? 4 : 2.6} color={OBJET} />)}
        </Partie>
        <Label x={0} y={1.4 * amp} dx={6} dy={18} text={`${2 ** etat.niveau} accroissements Δᵢ`} size={15} color="var(--text-2)" halo />
      </Graphe>
      <Graphe x={[-0.02, 1.02]} y={[-0.16 * haut, haut]} hauteur={186} titre="somme des carrés, au fil du temps" gradue={[[0, '0'], [0.5, 't = 1/2'], [1, '1']]} label={`La somme des carrés vaut ${fin.toFixed(2)} à la fin.`}>
        <Segment a={[0, 0]} b={[1, 1]} color={GRIS} width={2} dash="6 5" />
        <Label x={0.52} y={0.52} dx={10} dy={14} text="t" size={16} color="var(--text-2)" halo />
        <Partie montre={montre} cles="somme">
          <Curve points={escalier} color={color} width={2.4} />
          <Dot x={1} y={fin} r={5.5} color={color} />
          <Label x={1} y={fin} dx={-10} dy={fin > 0.85 * haut ? 24 : -10} anchor="end" text={`Q = ${fin.toFixed(2).replace('.', ',')}`} size={17} color={color} halo />
        </Partie>
      </Graphe>
    </div>
  );
}

const ORIGINE: Record<Cas, string> = {
  brownien: '',
  lisse: 'une courbe lisse et fixée d’avance : rien n’est aléatoire',
  racine: '$x(t)=\\sqrt t\\,G$ : chaque valeur est bien de loi $\\mathcal N(0,t)$, mais les accroissements ne sont pas indépendants',
};
const bon = (e: Etat) => e.cas === 'brownien';
export default definir<Etat>({
  titre: 'l’escalier des carrés',
  portee: 'Durée $T=1$, découpage régulier. Les espérances et variances sont exactes ; la trajectoire est un tirage parmi d’autres.',
  situations: [
    { id: 'brownien', nom: 'Mouvement brownien', etat: { cas: 'brownien', niveau: 5, graine: 77 }, voir: 'Affine le découpage : l’escalier se colle à la diagonale. La somme des carrés mesure le temps écoulé.' },
    { id: 'lisse', nom: 'Courbe lisse', etat: { cas: 'lisse', niveau: 5, graine: 4 }, voir: 'Pour une courbe dérivable, les carrés sont si petits que leur somme s’écrase sur $0$.' },
    { id: 'racine', nom: 'Bonnes lois, pas d’indépendance', etat: { cas: 'racine', niveau: 5, graine: 4 }, voir: 'Les valeurs ont les bonnes lois, prises une par une. Sans indépendance des accroissements, la somme des carrés s’effondre.' },
  ],
  lectures: {
    'variation-brownienne.intermediaire': {
      'h-B': { montre: 'trajet', constat: (e) => si(bon(e), undefined, ORIGINE[e.cas]) },
      def: { montre: 'accroissements', constat: (e) => vrai(`$${2 ** e.niveau}$ morceaux, $\\delta=${nb(2 ** -e.niveau, 4)}$`) },
      esp: { montre: 'somme', constat: (e) => si(bon(e), `$\\mathbb E[Q]=1$ ; sur ce tirage, $Q=${nb(Q(e))}$`, `$\\mathbb E[Q]=${nb(attendu(e).m, 3)}$ au lieu de $1$`) },
      mom: { montre: 'accroissements', constat: (e) => si(bon(e), `$2\\delta^2=${nb(2 * 4 ** -e.niveau, 5)}$`, e.cas === 'lisse' ? 'la variance est nulle' : 'faux dès le deuxième accroissement') },
      var: { montre: 'somme', constat: (e) => si(bon(e), `$\\operatorname{Var}(Q)=${nb(attendu(e).v, 4)}$`, `$\\operatorname{Var}(Q)=${nb(attendu(e).v, 4)}$, et non $${nb(2 / 2 ** e.niveau, 4)}$`) },
      borne: { montre: 'accroissements', constat: (e) => vrai(`les deux membres valent $${nb(2 / 2 ** e.niveau, 4)}$ pour un découpage régulier`) },
      fin: { montre: 'somme', constat: (e) => { const { m, v } = attendu(e); return si(v + (m - 1) ** 2 <= 2 / 2 ** e.niveau + 1e-12, `$\\mathbb E[(Q-1)^2]=${nb(v, 4)}$ ; ici $Q=${nb(Q(e))}$`, `$\\mathbb E[(Q-1)^2]=${nb(v + (m - 1) ** 2, 3)}$, plus grand que $2T\\delta=${nb(2 / 2 ** e.niveau, 3)}$`); } },
      'x-zero': { montre: 'somme', constat: (e) => si(!bon(e), 'vrai pour cette courbe-là', `les carrés sont petits, mais il y en a $${2 ** e.niveau}$ : leur somme vaut $${nb(Q(e))}$`) },
      'x-lisse': { montre: 'somme', constat: (e) => (bon(e) ? vrai('vrai pour une trajectoire brownienne ; essaie une courbe lisse') : faux(`ici $Q=${nb(Q(e), 3)}$`)) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, niveau: 3 + Math.floor(6 * r()), graine: Math.floor(1000 * r()) }),
  Reglages: ({ etat, change }) => <Regle label="Finesse du découpage" value={etat.niveau} min={1} max={FIN} step={1} format={(v) => `${2 ** v} morceaux`} onChange={(niveau) => change({ ...etat, niveau })} />,
});
