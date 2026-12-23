/**
 * Non corrélées et indépendantes ? En relief, la fonction caractéristique du couple et le produit
 * des deux autres : elles coïncident pour un vecteur gaussien non corrélé. Avec Y = ηX, chaque
 * coordonnée est gaussienne et la covariance nulle, mais le nuage est une croix.
 */
import { Dot, Poly } from '@/atlas-interactif/kit2d';
import { ParamSurface, Point3, Segment3 } from '@/atlas-interactif/kit3d';
import { alea, memo, normale } from '../alea';
import { Nom, Pile } from '../communs';
import { nb, type P2, type V3 } from '../geometrie';
import { AIDE, Constat, FAUX, Graphe, net, OBJET, Partie, Regle, REPERE } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { definir, faux, si } from '../types';

type Cas = 'droit' | 'signe' | 'incline';
interface Etat { cas: Cas; b: number; rho: number; s: number; t: number; graine: number }
/** Fonction caractéristique du couple, puis celle de chaque coordonnée : tout est explicite. */
const couple = (e: Etat, s: number, t: number) => (e.cas === 'signe' ? (Math.exp(-((s + t) ** 2) / 2) + Math.exp(-((s - t) ** 2) / 2)) / 2 : Math.exp(-(s * s + 2 * e.rho * e.b * s * t + (e.b * t) ** 2) / 2));
const produit = (e: Etat, s: number, t: number) => Math.exp(-(s * s + (e.b * t) ** 2) / 2);
const cov = (e: Etat) => (e.cas === 'incline' ? e.rho * e.b : 0);
const nuage = memo((cas: Cas, b: number, rho: number, graine: number): P2[] => {
  const r = alea(97 * graine + 13);
  const g = normale(r);
  return Array.from({ length: 330 }, (): P2 => { const x = g(); if (cas === 'signe') return [x, r() < 0.5 ? -x : x]; return [x, b * (rho * x + Math.sqrt(1 - rho * rho) * g())]; });
});
const M = 3;
const k = 0.62;
const h = 1.55;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { cas, b, rho, s, t, graine } = etat;
  const ok = cas === 'droit';
  const vif = ok ? OBJET : FAUX;
  const [f, g] = [couple(etat, s, t), produit(etat, s, t)];
  const pt = (x: number, y: number, z: number): V3 => [k * x, k * y, h * z - 0.55];
  const surface = net(montre, 'surface');
  return (
    <Pile>
      <Toile label="Fonction caractéristique du couple, et produit des fonctions caractéristiques." camera={[2.6, -4.1, 2.5]} labels={[nom('s', pt(M + 0.15, 0, 0), 's', encre), nom('t', pt(0, M + 0.15, 0), 't', encre)]}>
        <ParamSurface f={(x, y) => pt(x, y, couple(etat, x, y))} u={[-M, M, 72]} v={[-M, M, 72]} color={vif} opacity={surface ? 0.72 : 0.3} deps={[cas, b, rho]} />
        <ParamSurface f={(x, y) => pt(x, y, produit(etat, x, y) + 0.006)} u={[-M, M, 40]} v={[-M, M, 40]} color={AIDE} opacity={net(montre, 'produit') ? 0.34 : 0.13} deps={[b]} />
        <Segment3 a={pt(-M, 0, 0)} b={pt(M, 0, 0)} color={encre} width={1} /><Segment3 a={pt(0, -M, 0)} b={pt(0, M, 0)} color={encre} width={1} />
        <Segment3 a={pt(s, t, 0)} b={pt(s, t, Math.min(f, g))} color={encre} width={1.2} dashed />
        <Segment3 a={pt(s, t, g)} b={pt(s, t, f)} color={REPERE} width={4} />
        <Point3 p={pt(s, t, f)} color={vif} size={0.055} /><Point3 p={pt(s, t, g)} color={AIDE} size={0.05} />
      </Toile>
      <Graphe x={[-5.2, 5.2]} y={[-2.5, 2.9]} hauteur={322} titre="tirages du couple (X, Y)" gradue={[[-3, '−3'], [0, '0'], [3, '3']]} base={-2.18} label="Nuage de points du couple.">
        <Partie montre={montre} cles="carre"><Poly points={[[-1, -1], [1, -1], [1, 1], [-1, 1]]} fill={REPERE} stroke={REPERE} opacity={0.16} width={1.6} /><Nom montre={montre} cle="carre" x={5.2} y={2.9} dx={-6} dy={18} anchor="end" text="le carré : |X| ≤ 1 et |Y| ≤ 1" color={REPERE} size={15} /></Partie>
        <Partie montre={montre} cles="nuage carre">{nuage(cas, b, rho, graine).filter((p) => Math.abs(p[1]) < 2.1).map((p, i) => <Dot key={i} x={p[0]} y={p[1]} r={2.5} color={vif} />)}</Partie>
      </Graphe>
      <Constat>{`Au point $(s,t)=(${nb(s)}\\,;\\,${nb(t)})$ : le couple donne $${nb(f, 3)}$, le produit $${nb(g, 3)}$.`}</Constat>
    </Pile>
  );
}

const DANS = 0.6826894921;
const LIEN = `$\\mathbb P(|X|\\le1,\\,|Y|\\le1)=${nb(DANS)}$, et non $${nb(DANS ** 2)}$ : ici $|X|=|Y|$`;
export default definir<Etat>({
  titre: 'une cloche, ou une croix',
  portee: 'Deux coordonnées réelles, centrées. Les surfaces sont calculées exactement ; le nuage est un tirage de $330$ points.',
  situations: [
    { id: 'droit', nom: 'Couple gaussien, non corrélé', etat: { cas: 'droit', b: 0.7, rho: 0, s: 1, t: 1.2, graine: 1 }, voir: 'La surface du couple et celle du produit sont confondues : c’est cela, l’indépendance. Déplace $(s,t)$ : l’écart violet reste nul.' },
    { id: 'signe', nom: '$Y=\\eta X$', etat: { cas: 'signe', b: 1, rho: 0, s: 1.4, t: 1.4, graine: 1 }, voir: '$X$ et $Y$ sont chacune gaussiennes, de covariance nulle. Mais le nuage est une croix, et la surface a une crête le long de chaque diagonale.' },
    { id: 'incline', nom: 'Couple gaussien corrélé', etat: { cas: 'incline', b: 0.8, rho: 0.75, s: 1.2, t: 1.2, graine: 1 }, voir: 'Le couple est gaussien, mais son nuage penche : la covariance n’est pas nulle, et les surfaces se séparent.' },
  ],
  lectures: {
    'vecteurs-gaussiens.intermediaire': {
      'h-gauss': { montre: 'nuage', constat: (e) => si(e.cas !== 'signe', undefined, '$X+Y$ vaut $0$ une fois sur deux : ce n’est pas une variable gaussienne') },
      'h-cov': { montre: 'nuage', constat: (e) => si(e.cas !== 'incline', '$\\operatorname{Cov}(X,Y)=0$', `$\\operatorname{Cov}(X,Y)=${nb(cov(e))}$`) },
      fc: { montre: 'surface', constat: (e) => si(e.cas !== 'signe', `en $(${nb(e.s)}\\,;\\,${nb(e.t)})$ : $${nb(couple(e, e.s, e.t), 3)}$`, `en $(1\\,;\\,1)$ : $${nb(couple(e, 1, 1), 3)}$ à gauche, $e^{-1}=${nb(Math.exp(-1), 3)}$ à droite`) },
      var: { montre: 'nuage', constat: (e) => si(e.cas !== 'incline', undefined, `pour $s=t=1$ : $${nb(1 + e.b ** 2 + 2 * cov(e))}$ à gauche, $${nb(1 + e.b ** 2)}$ à droite`) },
      prod: { montre: 'surface produit', constat: (e) => si(e.cas === 'droit', undefined, `en $(1\\,;\\,1)$ : $${nb(couple(e, 1, 1), 3)}$ et $${nb(produit(e, 1, 1), 3)}$`), voir: 'Les deux surfaces sont-elles confondues partout ?' },
      fin: { montre: 'carre nuage', constat: (e) => si(e.cas === 'droit', undefined, e.cas === 'signe' ? LIEN : 'connaître $X$ déplace la loi de $Y$ : le nuage penche') },
      'x-chacun': { montre: 'carre nuage', constat: (e) => (e.cas === 'signe' ? faux(LIEN) : null) },
      'x-general': { montre: 'carre nuage', constat: (e) => (e.cas === 'signe' ? faux('ici $\\operatorname{Cov}(X,Y)=0$, et pourtant $|Y|=|X|$') : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, b: e.cas === 'signe' ? 1 : 0.5 + 0.45 * r(), rho: e.cas === 'incline' ? (r() < 0.5 ? -1 : 1) * (0.45 + 0.4 * r()) : 0, s: 0.5 + 1.6 * r(), t: 0.5 + 1.6 * r(), graine: 1 + Math.floor(900 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$s$" value={etat.s} min={-3} max={3} step={0.1} onChange={(s) => change({ ...etat, s })} />
      <Regle label="$t$" value={etat.t} min={-3} max={3} step={0.1} onChange={(t) => change({ ...etat, t })} />
    </>
  ),
});
