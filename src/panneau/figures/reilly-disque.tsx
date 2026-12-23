/**
 * La formule de Reilly spinorielle, vérifiée sur un disque de courbure constante κ dont le bord a
 * pour longueur 2π, avec un spineur ψ choisi au hasard. Les cinq intégrales sont calculées
 * séparément : l'intérieur et le bord aboutissent au même nombre.
 */
import { f2 } from '@/atlas-interactif/kit2d';
import { Point3 } from '@/atlas-interactif/kit3d';
import { alea, memo } from '../alea';
import { Cascade, Disque3, pointDuDisque, rayonConforme, Rideau3, signe } from '../bord';
import { Pile } from '../communs';
import type { Cx } from '../fourier';
import { nb } from '../geometrie';
import { AIDE, FAUX, GRIS, net, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { bilanDuDisque, carre, cis, conforme, conj, derivesDuDisque, diracDuBord, fois, foisS, hermite, normale2, plus, plusS, type Champ, type Spineur } from '../spineurs';
import { definir, faux, si, vrai } from '../types';

interface Etat { k: number; m: number; t: number; graine: number }

const TOUR = 2 * Math.PI;
/** ψ = e^{−w/2}(solution du plan + m · le reste) : pour m = 0, Dψ = 0 quelle que soit κ. */
const champ = memo((k: number, m: number, graine: number): Champ => {
  const r = alea(71 * graine + 3);
  const c = [0.75, 0.5, 0.6, 0.45, 0.6, 0.55, 0.5, 0.45].map((x): Cx => fois([x * (0.6 + 0.4 * r()), 0], cis(TOUR * r())));
  return (x, y) => {
    const z: Cx = [x, y];
    const e = conforme(k, Math.hypot(x, y)).ew ** -0.5;
    const q = x * x + y * y;
    const a = plus(plus(c[0]!, fois(c[1]!, z)), plus(fois(c[4]!, conj(z)), c[5]!, q), m);
    const b = plus(plus(c[2]!, fois(c[3]!, conj(z))), plus(fois(c[6]!, z), c[7]!, q), m);
    return [fois([e, 0], a), fois([e, 0], b)];
  };
});
const psi = (e: Etat) => champ(e.k, e.m, e.graine);
const bilan = memo((k: number, m: number, graine: number) => bilanDuDisque(k, champ(k, m, graine)));
const B = (e: Etat) => bilan(e.k, e.m, e.graine);
const H = (e: Etat) => Math.sqrt(1 - e.k);
const dedans = (e: Etat) => B(e).gradient + B(e).courbure - B(e).dirac;

/** Au point du bord d'angle t : les trois écritures de ν·Dψ + ∇_νψ. */
const auBord = memo((k: number, m: number, graine: number, t: number) => {
  const f = champ(k, m, graine);
  const [x, y] = [Math.cos(t), Math.sin(t)];
  const p = f(x, y);
  const d = derivesDuDisque(k, f, x, y);
  const le = (a: number, b: number) => plusS(foisS([a, 0], d.n1), foisS([b, 0], d.n2));
  const gauche = plusS(normale2(t, d.D), le(x, y));
  const tangent = le(-y, x);
  const milieu: Spineur = [fois([0, -1], tangent[0]), fois([0, 1], tangent[1])];
  const droite = plusS(diracDuBord(f, t), p, -Math.sqrt(1 - k) / 2);
  return { p, gauche, milieu, droite };
});
const P = (e: Etat) => auBord(e.k, e.m, e.graine, e.t);
const ecart = (a: Spineur, b: Spineur) => Math.sqrt(carre(plusS(a, b, -1)));
const taille = (p: Spineur) => nb(Math.sqrt(carre(p)));

const densite = (e: Etat, u: number, th: number) => {
  const f = psi(e);
  const r = Math.min(0.9999, rayonConforme(e.k, u));
  const [x, y] = [r * Math.cos(th), r * Math.sin(th)];
  const { n1, n2, D } = derivesDuDisque(e.k, f, x, y);
  return carre(n1) + carre(n2) + (e.k / 2) * carre(f(x, y)) - carre(D);
};
const densiteBord = (e: Etat, th: number) => {
  const f = psi(e);
  const p = f(Math.cos(th), Math.sin(th));
  return hermite(diracDuBord(f, th), p)[0] - (H(e) / 2) * carre(p);
};

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { k, m, graine, t } = etat;
  const b = B(etat);
  const pt = pointDuDisque(k);
  const cle = [m, graine];
  const pied = pt(1, t);
  const h = (th: number) => Math.max(-0.7, Math.min(0.7, 0.32 * densiteBord(etat, th)));
  return (
    <Pile>
      <Toile label={`Disque de courbure ${f2(k)}, teinté par la quantité intégrée à l'intérieur ; rideau : la quantité intégrée au bord.`} camera={[2, -2.6, 1.9]} labels={[nom('s', [1.16 * pt(1, 3.9)[0], 1.16 * pt(1, 3.9)[1], pt(1, 3.9)[2]], 'Σ', REPERE), nom('p', pied, 'θ', encre)]}>
        <Disque3 k={k} color="#7f8da0" opacity={net(montre, 'interieur') ? 0.86 : 0.3} colorAt={(u, th) => signe(densite(etat, u, th) / 2.2)} deps={cle} />
        <Rideau3 pied={(th) => pt(1, th)} h={h} color={RESULTAT} opacity={net(montre, 'bord') ? 0.5 : 0.16} deps={[k, ...cle]} />
        <Point3 p={pied} color={encre} size={0.045} />
      </Toile>
      <Cascade
        montre={montre}
        label="Les termes de la formule de Reilly, à l'intérieur puis au bord."
        groupes={[
          { titre: 'à l’intérieur', postes: [{ cle: 'interieur', nom: '∫ |∇ψ|²', v: b.gradient, color: AIDE }, { cle: 'interieur', nom: '∫ R|ψ|²/4', v: b.courbure, color: b.courbure < 0 ? FAUX : REPERE }, { cle: 'interieur', nom: '− ∫ |Dψ|²', v: -b.dirac, color: GRIS }] },
          { titre: 'au bord', postes: [{ cle: 'bord', nom: '∫ ⟨𝒟ψ, ψ⟩', v: b.bordD, color: RESULTAT }, { cle: 'bord', nom: '− ∫ H|ψ|²/2', v: -b.bordH, color: GRIS }] },
        ]}
      />
    </Pile>
  );
}

const deux = (a: number, b: number) => si(Math.abs(a - b) < 2e-3, `$${nb(a, 3)}$ des deux côtés`, `$${nb(a, 3)}$ et $${nb(b, 3)}$`);
export default definir<Etat>({
  titre: 'deux comptes, un seul total',
  portee: 'Disque de dimension $2$ et de courbure constante $\\kappa$, donc $R=2\\kappa$, dont le bord a pour longueur $2\\pi$ et pour courbure $H=\\sqrt{1-\\kappa}$. Le spineur $\\psi$ est quelconque, et chaque intégrale est calculée séparément.',
  situations: [
    { id: 'bombe', nom: 'Courbure positive', etat: { k: 0.6, m: 0.8, t: 0.9, graine: 2 }, voir: 'Les deux cascades finissent au même endroit. En haut, ce qui se passe à l’intérieur ; en bas, uniquement le bord.' },
    { id: 'plat', nom: 'Disque plat', etat: { k: 0, m: 0.8, t: 0.9, graine: 2 }, voir: 'Le terme de courbure disparaît, et la formule reste exacte.' },
    { id: 'negatif', nom: 'Courbure négative', etat: { k: -1.8, m: 0.5, t: 0.9, graine: 2 }, voir: 'Le terme de courbure tire vers la gauche. L’égalité tient toujours : c’est seulement le signe du total qui n’est plus garanti.' },
    { id: 'solution', nom: '$D\\psi=0$', etat: { k: 0.6, m: 0, t: 0.9, graine: 2 }, voir: 'Sans $|D\\psi|^2$, l’intérieur ne contient plus que des termes positifs : le bord hérite de ce signe.' },
  ],
  lectures: {
    'reilly-spinorielle.difficile': {
      'h-psi': { montre: 'interieur', constat: () => vrai() },
      'h-gauss': { montre: 'bord', constat: () => vrai() },
      decomp: { montre: 'bord', constat: (e) => si(ecart(P(e).gauche, P(e).milieu) < 1e-3, `en $\\theta=${nb(e.t)}$ : deux spineurs égaux, de taille $${taille(P(e).gauche)}$`), voir: 'La dérivée normale a disparu : il ne reste que des dérivées le long du bord.' },
      trace: { montre: 'bord', constat: (e) => vrai(`ici $H=${nb(H(e))}$`) },
      bord: { montre: 'bord', constat: (e) => si(ecart(P(e).gauche, P(e).droite) < 1e-3, `en $\\theta=${nb(e.t)}$ : deux spineurs égaux, de taille $${taille(P(e).droite)}$`) },
      lich: { montre: 'interieur', constat: (e) => deux(B(e).carreD, B(e).laplacien + B(e).courbure) },
      green1: { montre: 'interieur bord', constat: (e) => deux(B(e).carreD, B(e).dirac + B(e).bordG) },
      green2: { montre: 'interieur bord', constat: (e) => deux(B(e).laplacien, B(e).gradient - B(e).bordN) },
      assemble: { montre: 'interieur bord', constat: (e) => deux(dedans(e), B(e).bordG + B(e).bordN) },
      fin: { montre: 'interieur bord', constat: (e) => deux(dedans(e), B(e).bordD - B(e).bordH), voir: 'Les deux cascades s’arrêtent sur la même verticale.' },
      'x-plus': { montre: 'bord', constat: (e) => faux(`en $\\theta=${nb(e.t)}$, l’écart entre les deux membres vaut $H|\\psi|=${nb(H(e) * Math.sqrt(carre(P(e).p)))}$`) },
      'x-sansbord': { montre: 'bord', constat: (e) => (Math.abs(B(e).bordG) < 1e-3 ? vrai('ici $D\\psi=0$ : tout est nul') : faux(`$${nb(B(e).carreD)}$ et $${nb(B(e).dirac)}$ : il manque le terme de bord`)) },
    },
  },
  Figure,
  hasard: (r, e) => ({ k: e.k > 0 ? 0.2 + 0.6 * r() : e.k < 0 ? -0.5 - 2 * r() : 0, m: e.m === 0 ? 0 : 0.4 + 0.6 * r(), t: TOUR * r(), graine: 1 + Math.floor(900 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Courbure $\kappa$" value={etat.k} min={-2.5} max={0.9} step={0.05} onChange={(k) => change({ ...etat, k })} />
      <Regle label="Éloigner $\psi$ de $D\psi=0$" value={etat.m} min={0} max={1} step={0.05} onChange={(m) => change({ ...etat, m })} />
      <Regle label="Point du bord $\theta$" value={etat.t} min={0} max={6.28} step={0.04} onChange={(t) => change({ ...etat, t })} />
    </>
  ),
});
