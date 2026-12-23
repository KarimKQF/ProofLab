/**
 * λ ≥ ½ min H, sur des remplissages d'un cercle de longueur 2π : disque de courbure κ, ou domaine
 * ovale du plan. On impose la moitié P₊ψ = φ₊ au bord, l'intérieur rend l'autre moitié. Le rideau
 * montre la moitié rendue, le trait orange la moitié imposée. Si R < 0, la borne tombe.
 */
import { Curve, f2, Fenetre, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { ParamSurface, Polyline3 } from '@/atlas-interactif/kit3d';
import { memo } from '../alea';
import { Cascade, Disque3, pointDuDisque, Rideau3 } from '../bord';
import { Nom, Pile } from '../communs';
import { nb, type V3 } from '../geometrie';
import { AIDE, FAUX, Graphe, GRIS, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile } from '../outils3d';
import { bilanDuDisque, carre, conforme, moities, ovale, plusS } from '../spineurs';
import { definir, faux, si, vrai } from '../types';

interface Etat { genre: 'rond' | 'ovale'; k: number; q: number }

const TOUR = 2 * Math.PI;
const LAMBDA = 0.5;
interface Mesures {
  /** ½H le long du bord, en fonction de la longueur s. */
  demiH: P2[];
  min: number;
  bordD: number;
  bordH: number;
  masse: number;
  gradient: number;
  courbure: number;
  /** ∫|ψ − φ|² au bord. */
  ecart: number;
}
const mesures = memo((genre: 'rond' | 'ovale', k: number, q: number): Mesures => {
  if (genre === 'rond') {
    // φ = (1, 0) sur le cercle ; la solution est e^{−w/2}(1, 0), et elle rend exactement φ₋.
    const b = bilanDuDisque(k, (x, y) => [[conforme(k, Math.hypot(x, y)).ew ** -0.5, 0], [0, 0]]);
    const h = Math.sqrt(1 - k) / 2;
    return { demiH: [[0, h], [TOUR, h]], min: h, bordD: b.bordD, bordH: b.bordH, masse: TOUR, gradient: b.gradient, courbure: b.courbure, ecart: 0 };
  }
  const o = ovale(q);
  const n = o.bord.length;
  let ecart = 0;
  o.bord.forEach((p, i) => (ecart += carre(plusS(p.psi, p.phi, -1)) * ((((o.bord[(i + 1) % n]!.s - o.bord[(i + n - 1) % n]!.s) % TOUR) + TOUR) % TOUR) * 0.5));
  return { demiH: [...o.bord.map((p): P2 => [p.s, p.H / 2]), [TOUR, o.bord[0]!.H / 2]], min: Math.min(...o.bord.map((p) => p.H)) / 2, bordD: o.bordD, bordH: o.bordH, masse: o.masse, gradient: o.gradient, courbure: 0, ecart };
});
const M = (e: Etat) => mesures(e.genre, e.k, e.q);

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { genre, k, q } = etat;
  const m = M(etat);
  const rond = genre === 'rond';
  const o = rond ? null : ovale(q);
  const pt = pointDuDisque(k);
  const n = o?.bord.length ?? 160;
  const indice = (th: number) => Math.round((th / TOUR) * n) % n;
  const pied = (th: number): V3 => (o ? [o.bord[indice(th)]!.x, o.bord[indice(th)]!.y, 0] : pt(1, th));
  const rendue = (th: number) => -(o ? moities(o.bord[indice(th)]!.a, o.bord[indice(th)]!.psi)[1] : 0.5) * 1.05;
  const color = k < 0 ? FAUX : OBJET;
  const haut = Math.max(1.02, 1.42 * Math.max(...m.demiH.map((p) => p[1])));
  const depasse = m.min > LAMBDA + 1e-9;
  const tour = (f: (th: number) => V3) => Array.from({ length: n + 1 }, (_, i) => f((TOUR * i) / n));
  return (
    <Pile>
      <Toile label={rond ? `Disque de courbure ${f2(k)}, de bord 2π.` : 'Domaine ovale du plan, de bord 2π.'} camera={[1.9, -2.7, 1.75]} labels={[nom('o', o ? [0, 0, 0.06] : pt(0, 0), 'Ω', color), nom('p', (() => { const p = pied(5.5); return [1.14 * p[0], 1.14 * p[1], p[2] - 0.6] as V3; })(), 'P₊ψ', RESULTAT)]}>
        {o ? (
          <>
            <ParamSurface key="ovale" f={(r, a) => [o.demiAxes[0] * r * Math.cos(a), o.demiAxes[1] * r * Math.sin(a), 0]} u={[0, 1, 4]} v={[0, TOUR, 96]} color={OBJET} opacity={net(montre, 'interieur') ? 0.6 : 0.25} deps={[q]} />
            <Polyline3 points={tour(pied)} color={REPERE} width={2.8} />
          </>
        ) : (
          <Disque3 k={k} color={color} opacity={net(montre, 'interieur') ? 0.7 : 0.28} />
        )}
        <Rideau3 pied={pied} h={rendue} n={n} color={AIDE} opacity={net(montre, 'moities') ? 0.42 : 0.14} deps={[genre, k, q]} />
        <Polyline3 points={tour((th) => { const p = pied(th); return [1.004 * p[0], 1.004 * p[1], p[2] - 0.525]; })} color={RESULTAT} width={2.6} />
      </Toile>
      <Graphe x={[0, TOUR]} y={[0, haut]} hauteur={176} titre="moitié de la courbure H, le long du bord" gradue={[[0, '0'], [Math.PI, 'demi-tour'], [TOUR, '2π']]} label="Courbure du bord comparée à la valeur propre.">
        <Partie montre={montre} cles="courbure">
          <Fenetre domain={[0, TOUR, 0, haut]}>
            {depasse && <Poly points={[[0, LAMBDA], [TOUR, LAMBDA], [TOUR, m.min], [0, m.min]]} fill={FAUX} opacity={0.2} />}
            <Curve points={m.demiH} color={REPERE} width={2.8} />
          </Fenetre>
          {!rond && <Segment a={[0, m.min]} b={[TOUR, m.min]} color={REPERE} width={1.3} dash="4 4" />}
          <Nom montre={montre} cle="courbure" x={Math.PI / 2} y={m.min} anchor="middle" dy={depasse ? -8 : 19} text={`½ min H = ${f2(m.min)}`} color={REPERE} size={15.5} />
        </Partie>
        <Partie montre={montre} cles="valeur courbure"><Segment a={[0, LAMBDA]} b={[TOUR, LAMBDA]} color={RESULTAT} width={2.6} /><Nom montre={montre} cle="valeur courbure" x={Math.PI / 2} y={LAMBDA} dy={depasse ? 19 : -8} anchor="middle" text="λ = 0,5" color={RESULTAT} size={15.5} /></Partie>
      </Graphe>
      <Cascade
        montre={montre}
        label="Formule de Reilly pour ψ : le bord, puis l'intérieur."
        groupes={[
          { titre: 'au bord', postes: [{ cle: 'bord', nom: '∫ ⟨𝒟ψ, ψ⟩', v: m.bordD, color: RESULTAT }, { cle: 'bord courbure', nom: '− ∫ H|ψ|²/2', v: -m.bordH, color: GRIS }] },
          { titre: 'à l’intérieur', postes: [{ cle: 'interieur', nom: '∫ |∇ψ|²', v: m.gradient, color: AIDE }, { cle: 'interieur', nom: '∫ R|ψ|²/4', v: m.courbure, color: m.courbure < 0 ? FAUX : REPERE }] },
        ]}
      />
    </Pile>
  );
}

const PI = nb(Math.PI, 3);
const nonNul = (x: number) => (Math.abs(x) < 5e-4 ? 0 : x);
export default definir<Etat>({
  titre: 'remplir un cercle, et rendre une moitié',
  portee: 'Dimension $2$ : le bord est un cercle de longueur $2\\pi$, dont la première valeur propre est $\\lambda=\\frac12$. $\\Omega$ est un disque de courbure constante $\\kappa$, avec $R=2\\kappa$, ou un ovale du plan. On prend $|\\varphi|=1$.',
  situations: [
    { id: 'bombe', nom: '$R>0$', etat: { genre: 'rond', k: 0.6, q: 1 }, voir: 'L’intérieur se bombe et le bord se courbe moins : $\\frac12H$ passe sous $\\lambda$. Le total de la cascade est positif.' },
    { id: 'plat', nom: 'Disque plat', etat: { genre: 'rond', k: 0, q: 1 }, voir: 'Le cas d’égalité : $\\lambda=\\frac12H$, et le total est nul.' },
    { id: 'ovale', nom: 'Bord ovale', etat: { genre: 'ovale', k: 0, q: 1.8 }, voir: 'La moitié rendue ondule : ce n’est pas $\\varphi_-$. Et $\\frac12H$ dépasse $\\lambda$ aux deux bouts de l’ovale : seul son minimum est borné.' },
    { id: 'negatif', nom: '$R<0$', etat: { genre: 'rond', k: -1.4, q: 1 }, voir: 'Trop de surface pour ce bord : elle se plisse, $\\frac12H$ dépasse $\\lambda$, et le total de la cascade devient négatif.' },
  ],
  lectures: {
    'borne-bord.difficile': {
      'h-omega': { montre: 'interieur', constat: (e) => vrai(`$\\min_\\Sigma H=${nb(2 * M(e).min)}$`) },
      'h-R': { montre: 'interieur', constat: (e) => si(e.k >= 0, `$R=${nb(2 * e.k)}$`, `$R=${nb(2 * e.k)}$`) },
      'h-phi': { montre: 'valeur', constat: () => vrai('$\\lambda=\\frac12$ sur un cercle de longueur $2\\pi$') },
      echange: { montre: 'moities', constat: () => vrai(`$\\|\\varphi_+\\|^2=\\|\\varphi_-\\|^2=\\pi$`) },
      mit: { montre: 'moities interieur', constat: () => vrai(), voir: 'On impose le trait orange ; l’intérieur répond par le rideau.' },
      moitie: { montre: 'moities', constat: (e) => si(Math.abs(M(e).masse - TOUR) < 1e-3, `$\\int_\\Sigma|\\psi|^2=${nb(M(e).masse, 3)}$, soit $2\\pi$`), voir: 'Le rideau et la bande sous le trait orange ont la même aire.' },
      reilly: { montre: 'bord interieur', constat: (e) => si(e.k >= 0, `le total vaut $${nb(nonNul(M(e).bordD - M(e).bordH), 3)}$`, `le total vaut $${nb(M(e).bordD - M(e).bordH, 3)}$ : il est négatif`), voir: 'Les deux cascades finissent au même endroit. De quel côté de $0$ ?' },
      bord: { montre: 'bord', constat: (e) => si(M(e).bordD <= Math.PI + 1e-6, `$${nb(M(e).bordD, 3)}\\le${PI}$`) },
      courbure: { montre: 'courbure', constat: (e) => si(M(e).bordH >= M(e).min * TOUR - 1e-4, `$${nb(M(e).bordH, 3)}\\ge${nb(M(e).min * TOUR, 3)}$`) },
      fin: { montre: 'valeur courbure', constat: (e) => si(LAMBDA >= M(e).min - 1e-9, `$${nb(LAMBDA)}\\ge${nb(M(e).min)}$`, `$${nb(LAMBDA)}<${nb(M(e).min)}$`), voir: 'La ligne orange passe-t-elle au-dessus du point le plus bas de la courbe violette ?' },
      'x-prolonge': { montre: 'moities', constat: (e) => (M(e).ecart < 1e-6 ? vrai('ici oui, grâce à la symétrie du disque') : faux(`la moitié rendue n’est pas $\\varphi_-$ : $\\int_\\Sigma|\\psi-\\varphi|^2=${nb(M(e).ecart, 3)}$`)) },
      'x-perte': { montre: 'bord', constat: (e) => (M(e).ecart < 1e-6 ? vrai('ici oui, grâce à la symétrie du disque') : faux(`$${nb(M(e).bordD, 3)}$ et $${nb(LAMBDA * M(e).masse, 3)}$`)) },
    },
  },
  Figure,
  hasard: (r, e) => (e.genre === 'ovale' ? { ...e, q: 1.35 + 0.7 * r() } : { ...e, k: e.k > 0 ? 0.15 + 0.65 * r() : e.k < 0 ? -0.5 - 1.9 * r() : 0 }),
  Reglages: ({ etat, change }) =>
    etat.genre === 'ovale' ? (
      <Regle label="Allongement de l’ovale" value={etat.q} min={1} max={2.1} step={0.05} onChange={(q) => change({ ...etat, q })} />
    ) : (
      <Regle label="Courbure $\kappa$ de l’intérieur" value={etat.k} min={-2.5} max={0.9} step={0.05} onChange={(k) => change({ ...etat, k })} />
    ),
});
