/**
 * Girsanov : on ne touche pas aux trajectoires, on change leur poids. Traits épais : poids
 * Z_T grand. Cas non borné : θ = 1/R, avec R la norme d'un brownien de l'espace parti à distance
 * 1 de l'origine. Alors Z = 1/R et W = R − 1 reste au-dessus de −1 : la masse qui manque est
 * la probabilité qu'un brownien touche −1.
 */
import { ClippedCurve, Curve, Label, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { alea, brownien, densite, memo, normale, repartition } from '../alea';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, GRIS, OBJET, Partie, Regle, RESULTAT } from '../outils';

type Cas = 'constant' | 'bessel' | 'oubli';
interface Etat { cas: Cas; theta: number }
const NIV = 6;
const M = 2 ** NIV;
const NB = 34;
interface Chemin { W: number[]; Z: number[] }
const chemins = memo((cas: Cas, theta: number): Chemin[] =>
  Array.from({ length: NB }, (_, k) => {
    if (cas === 'bessel') {
      const g = normale(alea(900 + k));
      const p = [1, 0, 0];
      const R = [1];
      for (let i = 0; i < M; i++) {
        for (let j = 0; j < 3; j++) p[j] = p[j]! + g() / Math.sqrt(M);
        R.push(Math.hypot(...p));
      }
      return { W: R.map((r) => r - 1), Z: R.map((r) => 1 / r) };
    }
    const b = brownien(300 + k, NIV);
    return { W: b.map((x, i) => x + (theta * i) / M), Z: b.map((x, i) => (cas === 'oubli' ? 1 : Math.exp(-theta * x - (theta * theta * i) / (2 * M)))) };
  }),
);
/** E[Z_t], exacte. */
const masse = (cas: Cas, t: number) => (cas === 'bessel' && t > 0 ? 2 * repartition(1 / Math.sqrt(t)) - 1 : 1);
/** Densité pondérée de W_1. Bessel : celle d'un brownien qui n'a jamais touché −1. */
const sousQ = ({ cas, theta }: Etat, w: number) => (cas === 'constant' ? densite(w) : cas === 'oubli' ? densite(w, theta) : w <= -1 ? 0 : densite(w) - densite(w, -2));
const sousP = ({ cas, theta }: Etat, w: number) => (cas === 'bessel' ? (w <= -1 ? 0 : (1 + w) * (densite(w) - densite(w, -2))) : densite(w, theta));

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, theta } = etat;
  const l = chemins(cas, theta);
  const ys = Array.from({ length: 101 }, (_, i) => -3.4 + (6.8 * i) / 100);
  const D = 0.62;
  const cloche = (f: (w: number) => number): P2[] => ys.map((w): P2 => [1.04 + D * f(w), w]);
  const bon = cas === 'constant';
  return (
    <div className="space-y-1">
      <Graphe x={[-0.03, 1.46]} y={[-3.4, 3.4]} hauteur={262} label="Trajectoires de W, plus épaisses quand leur poids est grand ; à droite, les lois de W au temps un.">
        <Partie montre={montre} cles="chemins">
          {l.map((c, k) => <Curve key={k} points={c.W.map((w, i): P2 => [i / M, w])} color={OBJET} width={Math.max(0.35, Math.min(5, 1.5 * c.Z[M]!))} />)}
        </Partie>
        {!montre.has('B') && cas !== 'bessel' && <Segment a={[0, 0]} b={[1, theta]} color={GRIS} width={2} dash="6 5" />}
        {cas === 'bessel' && <Segment a={[0, -1]} b={[1, -1]} color={FAUX} width={2} dash="6 5" />}
        {cas === 'bessel' && <Label x={0} y={-1} dx={6} dy={22} text="aucune trajectoire ne descend sous −1" size={15} color={FAUX} halo />}
        <Segment a={[1.04, -3.4]} b={[1.04, 3.4]} color="var(--line-strong)" width={1} />
        <Partie montre={montre} cles="lois">
          <Curve points={cloche((w) => sousP(etat, w))} color={GRIS} width={1.8} dash="5 4" />
          <Curve points={cloche((w) => sousQ(etat, w))} color={bon ? RESULTAT : FAUX} width={2.8} />
          {!bon && <Curve points={cloche((w) => densite(w))} color={RESULTAT} width={1.6} dash="3 4" />}
        </Partie>
        {montre.has('B') && cas === 'constant' && (
          <g>
            <Curve points={cloche((w) => densite(w, -theta))} color={FAUX} width={2.4} />
            <Label x={1.05} y={-3.1} text="B, pondéré" size={14.5} color={FAUX} />
          </g>
        )}
        <Label x={0} y={3.4} dx={6} dy={18} text="W = B + ∫θ ds, épaisseur = poids" size={15} color="var(--text-2)" halo />
        <Label x={1.45} y={3.4} dy={18} text={bon ? 'loi pondérée' : 'loi obtenue'} anchor="end" size={14.5} color={bon ? RESULTAT : FAUX} halo />
      </Graphe>
      <Graphe x={[-0.03, 1.46]} y={[-0.85, 3.3]} hauteur={132} titre="le poids Zₜ, et sa moyenne" gradue={[[0, 't = 0'], [1, '1']]} label={`Moyenne du poids au temps un : ${masse(cas, 1).toFixed(3)}.`}>
        <Partie montre={montre} cles="poids">
          {l.map((c, k) => <ClippedCurve key={k} points={c.Z.map((z, i): P2 => [i / M, z])} domain={[0, 1, 0, 3.2]} color={AIDE} width={0.7} />)}
          <Segment a={[0, 1]} b={[1, 1]} color={GRIS} width={1.4} dash="5 4" />
          <Curve points={Array.from({ length: 51 }, (_, i): P2 => [i / 50, masse(cas, i / 50)])} color={bon ? RESULTAT : FAUX} width={3} />
          <Label x={1.04} y={masse(cas, 1)} dy={5} text={`E[Z₁] = ${masse(cas, 1).toFixed(2).replace('.', ',')}`} size={16} color={bon ? RESULTAT : FAUX} />
        </Partie>
      </Graphe>
    </div>
  );
}

const C2 = (e: Etat) => e.theta ** 2;
const NONBORNE = '$\\theta_t=\\frac1{R_t}$ devient aussi grand qu’on veut quand $R_t$ approche de $0$';
const OUBLI = 'on a pris $Z=1$ : le poids a été oublié';
const PERTE = 'il manque $0{,}317$ : la probabilité qu’un mouvement brownien touche $-1$ avant l’instant $1$';
const bon = (e: Etat) => e.cas === 'constant';
export default definir<Etat>({
  titre: 'mêmes trajectoires, autres poids',
  portee: 'Durée $T=1$. Trente-quatre trajectoires pour voir ; les lois et les espérances sont exactes.',
  situations: [
    { id: 'constant', nom: 'θ constant', etat: { cas: 'constant', theta: 1.1 }, voir: 'La dérive pousse $W$ vers le haut. Le poids épaissit les trajectoires basses et affine les hautes : la loi pondérée est centrée.' },
    { id: 'bessel', nom: 'θ non borné', etat: { cas: 'bessel', theta: 1.1 }, voir: 'Ici $W$ ne descend jamais sous $-1$. Aucun poids ne peut créer les trajectoires qui manquent : la masse totale tombe à $0{,}68$.' },
    { id: 'oubli', nom: 'Sans le poids', etat: { cas: 'oubli', theta: 1.1 }, voir: 'On garde $\\mathbb P$ : $W$ a une dérive, ce n’est pas un mouvement brownien.' },
  ],
  lectures: {
    'girsanov.intermediaire': {
      'h-theta': { montre: 'chemins', constat: (e) => si(e.cas !== 'bessel', `$\\theta=${nb(e.theta)}$`, NONBORNE) },
      'def-Z': { montre: 'poids', constat: (e) => si(e.cas !== 'oubli', undefined, OUBLI) },
      ito: { montre: 'poids', constat: (e) => si(e.cas !== 'oubli', undefined, OUBLI) },
      borne: { montre: 'poids', constat: (e) => si(e.cas !== 'bessel', e.cas === 'constant' ? `$\\mathbb E[Z_1^2]=e^{\\theta^2}=${nb(Math.exp(C2(e)))}$` : undefined, 'aucune constante $C$ ne convient') },
      carre: { montre: 'poids', constat: (e) => si(e.cas !== 'bessel', undefined, '$\\mathbb E\\int_0^1\\theta_s^2Z_s^2\\,ds=\\mathbb E\\int_0^1R_s^{-4}\\,ds=+\\infty$') },
      mart: { montre: 'poids', constat: (e) => si(bon(e), 'la moyenne de $Z_t$ reste à $1$', e.cas === 'bessel' ? 'la moyenne de $Z_t$ décroît' : OUBLI) },
      fin: { montre: 'poids', constat: (e) => si(e.cas !== 'bessel', '$\\mathbb E[Z_1]=1$', `$\\mathbb E[Z_1]=${nb(masse('bessel', 1), 3)}$ : ${PERTE}`) },
      'x-classique': { montre: 'poids', constat: (e) => (e.cas === 'constant' && Math.abs(e.theta) > 0.05 ? faux(`ce calcul donnerait $\\mathbb E[Z_1]=e^{-\\theta^2/2}=${nb(Math.exp(-C2(e) / 2))}$, au lieu de $1$`) : null) },
      'x-tout': { montre: 'poids', constat: (e) => (e.cas === 'bessel' ? faux(`$dZ=-\\theta Z\\,dB$, et pourtant $\\mathbb E[Z_1]=${nb(masse('bessel', 1), 3)}$`) : vrai('ici $\\theta$ est borné')) },
    },
    'girsanov.difficile': {
      'h-Z': { montre: 'poids', constat: (e) => si(bon(e), `$\\theta=${nb(e.theta)}$`, e.cas === 'bessel' ? NONBORNE : OUBLI) },
      'def-W': { montre: 'chemins', constat: () => vrai() },
      ito: { montre: 'chemins', constat: (e) => si(e.cas !== 'oubli', undefined, 'sans le poids, le terme en $dt$ reste') },
      mart: { montre: 'poids', constat: (e) => si(bon(e), undefined, e.cas === 'bessel' ? 'pour $u=0$, $N=Z$ : sa moyenne décroît' : 'la moyenne de $N_t$ change avec $t$') },
      bayes: { montre: 'poids', constat: (e) => si(e.cas !== 'bessel', undefined, '$\\mathbb Q$ n’est pas une probabilité : sa masse est $0{,}683$') },
      cond: { montre: 'lois', constat: (e) => si(bon(e), 'à droite, la loi pondérée est celle de $\\mathcal N(0,1)$', 'la loi obtenue n’est pas $\\mathcal N(0,1)$') },
      fin: { montre: 'lois chemins', constat: (e) => si(bon(e), 'la loi pondérée de $W_1$ est centrée, de variance $1$', e.cas === 'bessel' ? PERTE : `$W_1$ a pour moyenne $${nb(e.theta)}$`) },
      'x-B': { montre: 'B lois', constat: (e) => (e.cas === 'constant' && Math.abs(e.theta) > 0.05 ? faux(`sous $\\mathbb Q$, $B_1=W_1-\\theta$ a pour moyenne $${nb(-e.theta)}$`) : e.cas === 'oubli' ? vrai('vrai ici, puisque la probabilité n’a pas changé') : null) },
      'x-echelle': { montre: 'chemins', constat: (e) => { const w = chemins(e.cas === 'bessel' ? 'constant' : e.cas, e.theta)[0]!.W; const q = w.slice(1).reduce((s, x, i) => s + 4 * (x - w[i]! - e.theta / M) ** 2, 0); return faux(`sur la première trajectoire, la somme des carrés de $2B$ vaut $${nb(q, 1)}$, près de $4$ et non de $1$. Un poids ne change pas la trajectoire`); } },
    },
  },
  Figure,
  hasard: (r, e) => (e.cas === 'constant' ? { ...e, theta: (r() < 0.5 ? -1 : 1) * (0.3 + 1.1 * r()) } : e.cas === 'oubli' ? { ...e, theta: 0.3 + 1.1 * r() } : e),
  Reglages: ({ etat, change }) => (etat.cas === 'bessel' ? null : <Regle label="Dérive $\theta$" value={etat.theta} min={-1.6} max={1.6} step={0.05} onChange={(theta) => change({ ...etat, theta })} />),
});
