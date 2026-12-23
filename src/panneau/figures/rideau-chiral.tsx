/**
 * Le terme de bord sous la condition chirale, sur le disque unité du plan. La surface a pour
 * hauteur ⟨Dψ,φ⟩ − ⟨ψ,Dφ⟩ ; le rideau dressé sur le bord a pour hauteur ⟨ν·ψ,φ⟩. Le volume de l'une
 * est toujours l'aire de l'autre. Quand ψ et φ vérifient la condition, le rideau tombe à zéro.
 */
import { Curve, Dot, f2, Segment } from '@/atlas-interactif/kit2d';
import { Arrow3, ParamSurface, Polyline3 } from '@/atlas-interactif/kit3d';
import { alea, memo } from '../alea';
import { Rideau3 } from '../bord';
import { Aire, courbe, integrale, Nom, Pile } from '../communs';
import type { Cx } from '../fourier';
import { nb, type V3 } from '../geometrie';
import { FAUX, Graphe, Legende, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { carre, chi, cis, conj, dirac, fois, gauss, hermite, I, mit, normale2, plus, plusS, type Champ, type Spineur } from '../spineurs';
import { definir, faux, si, vrai } from '../types';

type Cas = 'chirale' | 'sans' | 'commute';
interface Etat { cas: Cas; m: number; t: number; graine: number }

const TOUR = 2 * Math.PI;
const UN: Cx = [1, 0];
/** c₀ + c₁z + c₂z̄ : un polynôme tiré au hasard, de taille modérée. */
const affine = (r: () => number, tete: Cx): ((z: Cx) => Cx) => {
  const c = Array.from({ length: 2 }, (): Cx => fois([0.55 * r() + 0.15, 0], cis(TOUR * r())));
  return (z) => plus(plus(tete, fois(c[0]!, z)), fois(c[1]!, conj(z)));
};
/** ψ = (f, −z f + (1 − |z|²) g) vérifie χψ = −ψ au bord ; avec −i z à la place de −z, c'est iν·ψ = −ψ. */
const paire = memo((cas: Cas, m: number, graine: number): { psi: Champ; phi: Champ } => {
  if (cas === 'sans') return { psi: (x) => [[m * x, 0], [0, 0]], phi: () => [[0, 0], UN] };
  const r = alea(31 * graine + 5);
  const u: Cx = cas === 'chirale' ? [-1, 0] : [0, -1];
  const faire = (tete: Cx, ecart: Cx): Champ => {
    const f = affine(r, tete);
    const g = affine(r, fois([0.5, 0], cis(TOUR * r())));
    return (x, y) => {
      const z: Cx = [x, y];
      const a = f(z);
      return [a, plus(plus(fois(fois(u, z), a), g(z), 1 - x * x - y * y), ecart, m)];
    };
  };
  return { psi: faire(UN, [0.5, 0.35]), phi: faire(cas === 'chirale' ? UN : I, [0.7, -0.3]) };
});
const D = (e: Etat) => paire(e.cas, e.m, e.graine);
const bord = (e: Etat, t: number) => hermite(normale2(t, D(e).psi(Math.cos(t), Math.sin(t))), D(e).phi(Math.cos(t), Math.sin(t)))[0];
const dedans = (e: Etat, x: number, y: number): [number, number] => {
  const { psi, phi } = D(e);
  return [hermite(dirac(psi, x, y), phi(x, y))[0], hermite(psi(x, y), dirac(phi, x, y))[0]];
};
interface Mesures { g: number; d: number; rideau: number; pic: number; haut: number; tPic: number }
const mesures = memo((cas: Cas, m: number, graine: number): Mesures => {
  const e: Etat = { cas, m, t: 0, graine };
  const na = 32;
  const o: Mesures = { g: 0, d: 0, rideau: integrale((t) => bord(e, t), 0, TOUR, 128), pic: 0, haut: 0, tPic: 0 };
  for (const [r, poids] of gauss(14))
    for (let j = 0; j < na; j++) {
      const a = (TOUR * j) / na;
      const [p, q] = dedans(e, r * Math.cos(a), r * Math.sin(a));
      const dv = (r * poids * TOUR) / na;
      o.g += p * dv;
      o.d += q * dv;
      o.haut = Math.max(o.haut, Math.abs(p - q));
    }
  for (let j = 0; j < 96; j++) {
    const t = (TOUR * j) / 96;
    if (Math.abs(bord(e, t)) > o.pic + 1e-9) [o.pic, o.tPic] = [Math.abs(bord(e, t)), t];
  }
  return o;
});
const M = (e: Etat) => mesures(e.cas, e.m, e.graine);
const involution = (cas: Cas) => (cas === 'commute' ? mit : chi);
/** Taille de la moitié interdite, P₊ψ, au point d'angle t. */
const interdite = (e: Etat, p: Spineur, t: number) => Math.sqrt(carre(plusS(p, involution(e.cas)(t, p))) / 4);
const respecte = (e: Etat) => e.cas !== 'sans' && e.m === 0;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { cas, m, t, graine } = etat;
  const o = M(etat);
  const ech = 0.82 / Math.max(o.haut, o.pic, 1);
  const plat = o.pic < 1e-6;
  const vif = plat ? RESULTAT : FAUX;
  const deps = [cas, m, graine];
  const n: V3 = [Math.cos(t), Math.sin(t), 0];
  const taille = (s: number) => carre(D(etat).psi(Math.cos(s), Math.sin(s)));
  const haut = Math.max(1, ...Array.from({ length: 64 }, (_, i) => taille((TOUR * i) / 64)), o.pic);
  const bas = Math.min(0, ...Array.from({ length: 64 }, (_, i) => bord(etat, (TOUR * i) / 64)));
  const y0 = Math.min(-0.16 * haut, 1.12 * bas);
  return (
    <Pile>
      <Toile label="Surface de hauteur ⟨Dψ,φ⟩ − ⟨ψ,Dφ⟩ sur le disque, et rideau de hauteur ⟨ν·ψ,φ⟩ sur son bord." camera={[2.1, -2.6, 1.9]} labels={[nom('s', [-1.04, 0.32, 0], 'Σ', REPERE), nom('n', [1.42 * n[0], 1.42 * n[1], 0], 'ν', encre)]}>
        <ParamSurface f={(r, a) => { const [x, y] = [r * Math.cos(a), r * Math.sin(a)]; const [p, q] = dedans(etat, x, y); return [x, y, ech * (p - q)]; }} u={[0, 1, 26]} v={[0, TOUR, 72]} color={OBJET} opacity={net(montre, 'membrane') ? 0.62 : 0.2} deps={deps} />
        <ParamSurface f={(r, a) => [r * Math.cos(a), r * Math.sin(a), 0]} u={[0, 1, 2]} v={[0, TOUR, 72]} color={REPERE} opacity={0.12} deps={[]} />
        <Polyline3 points={Array.from({ length: 97 }, (_, i): V3 => [Math.cos((TOUR * i) / 96), Math.sin((TOUR * i) / 96), 0])} color={REPERE} width={2.8} />
        {!plat && <Rideau3 pied={(s) => [Math.cos(s), Math.sin(s), 0]} h={(s) => ech * bord(etat, s)} color={FAUX} opacity={net(montre, 'rideau') ? 0.62 : 0.2} deps={deps} />}
        <Arrow3 a={n} b={[1.32 * n[0], 1.32 * n[1], 0]} color={encre} width={1.4} />
      </Toile>
      <Graphe x={[0, TOUR]} y={[y0, 1.62 * haut]} hauteur={176} titre="le long du bord" gradue={[[0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π'], [1.5 * Math.PI, '3π/2'], [TOUR, '2π']]} base={y0} label="Taille de ψ au bord, et terme de bord.">
        <Segment a={[0, 0]} b={[TOUR, 0]} color="var(--line-strong)" width={1} />
        <Partie montre={montre} cles="taille"><Curve points={courbe(taille, 0, TOUR, 160)} color={OBJET} width={2.4} /></Partie>
        <Partie montre={montre} cles="rideau"><Aire points={courbe((s) => bord(etat, s), 0, TOUR, 160)} color={vif} /><Curve points={courbe((s) => bord(etat, s), 0, TOUR, 160)} color={vif} width={3} /></Partie>
        <Segment a={[t, y0]} b={[t, 1.2 * haut]} color="var(--line-strong)" width={1.2} dash="4 4" />
        <Dot x={t} y={bord(etat, t)} r={5.5} color={vif} />
        <Nom montre={montre} cle="taille" x={t} y={taille(t)} dx={t > 4.6 ? -8 : 8} dy={-7} anchor={t > 4.6 ? 'end' : 'start'} text={`|ψ|² = ${f2(taille(t))}`} color={OBJET} size={15} />
      </Graphe>
      <Legende montre={montre} items={[{ cle: 'membrane', nom: 'volume sous la surface :', valeur: f2(o.g - o.d, 3), color: OBJET }, { cle: 'rideau', nom: 'aire du rideau, $\\int_\\Sigma\\langle\\nu\\cdot\\psi,\\varphi\\rangle$ :', valeur: f2(o.rideau, 3), color: vif }]} />
    </Pile>
  );
}

const reste = (e: Etat) => `en $\\theta=${nb(M(e).tPic)}$ : $\\langle\\nu\\cdot\\psi,\\varphi\\rangle=${nb(bord(e, M(e).tPic))}$`;
const sym = (e: Etat) => `$${nb(M(e).g, 3)}$ et $${nb(M(e).d, 3)}$`;

export default definir<Etat>({
  titre: 'un rideau qui tombe à zéro',
  portee: 'Le domaine est le disque unité du plan, avec des spineurs de $\\mathbb C^2$ et $\\chi=\\nu\\cdot\\omega$, où $\\omega=i\\,e_1\\cdot e_2\\cdot$. On dessine les parties réelles.',
  situations: [
    { id: 'chirale', nom: 'Condition chirale', etat: { cas: 'chirale', m: 0, t: 0.9, graine: 3 }, voir: 'La surface monte et descend, mais son volume total est nul : au bord, le rideau est plat. Pourtant $\\psi$ n’y est pas nul.' },
    { id: 'sans', nom: 'Sans condition', etat: { cas: 'sans', m: 1, t: 0, graine: 1 }, voir: 'Ici $\\psi=x_1\\varphi_0$ et $\\varphi=e_1\\cdot\\varphi_0$. La surface est un plateau, et tout son volume se retrouve dans le rideau.' },
    { id: 'presque', nom: 'Condition presque vérifiée', etat: { cas: 'chirale', m: 0.6, t: 0.9, graine: 3 }, voir: 'Règle l’écart à la condition : le rideau grandit dès qu’on s’en éloigne, et les deux intégrales ne sont plus égales.' },
    { id: 'commute', nom: '$\\chi$ commute avec $\\nu\\cdot$', etat: { cas: 'commute', m: 0, t: 0.9, graine: 2 }, voir: 'Avec $\\chi=i\\nu\\cdot$, on annule encore la moitié du spineur au bord. Mais c’est la mauvaise moitié : le rideau reste debout.' },
  ],
  lectures: {
    'conditions-bord.intermediaire': {
      'h-D': { montre: 'membrane', constat: () => vrai() },
      'h-chi': { montre: 'rideau', constat: (e) => si(e.cas !== 'commute', undefined, 'ici $\\chi=i\\nu\\cdot$ commute avec $\\nu\\cdot$') },
      'h-bord': { montre: 'rideau taille', constat: (e) => si(respecte(e), 'la moitié $P_+$ est nulle tout le long du bord', `en $\\theta=${nb(e.cas === 'sans' ? 0 : e.t)}$ : $|P_+\\psi|=${nb(interdite(e, D(e).psi(Math.cos(e.cas === 'sans' ? 0 : e.t), Math.sin(e.cas === 'sans' ? 0 : e.t)), e.cas === 'sans' ? 0 : e.t))}$`) },
      div: { montre: 'membrane', constat: () => vrai(), voir: 'La hauteur de la surface est une divergence.' },
      green: { montre: 'membrane rideau', constat: (e) => si(Math.abs(M(e).g - M(e).d - M(e).rideau) < 0.02, `$${nb(M(e).g - M(e).d, 3)}$ des deux côtés`), voir: 'Le volume sous la surface est l’aire du rideau, comptées avec leur signe.' },
      signe: { montre: 'rideau', constat: (e) => si(M(e).pic < 1e-6, undefined, reste(e)), voir: '$\\nu\\cdot$ envoie la moitié permise dans la moitié interdite, qui lui est orthogonale.' },
      nul: { montre: 'rideau', constat: (e) => si(M(e).pic < 1e-6, 'le rideau est plat', reste(e)) },
      fin: { montre: 'membrane rideau', constat: (e) => si(Math.abs(M(e).rideau) < 1e-3, `les deux intégrales valent $${nb(M(e).g, 3)}$`, sym(e)) },
      'x-tout': { montre: 'taille', constat: (e) => (respecte(e) && e.cas === 'chirale' ? faux(`le rideau est plat, et pourtant $|\\psi|^2=${nb(carre(D(e).psi(Math.cos(e.t), Math.sin(e.t))))}$ en $\\theta=${nb(e.t)}$`) : null) },
      'x-auto': { horsFigure: 'La figure teste la symétrie sur deux spineurs. L’auto-adjonction parle du domaine entier et de la régularité au bord.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, graine: 1 + Math.floor(900 * r()), t: TOUR * r(), m: e.cas === 'sans' ? 0.6 + 0.8 * r() : e.m === 0 ? 0 : 0.4 + 0.6 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Point du bord $\theta$" value={etat.t} min={0} max={6.28} step={0.04} onChange={(t) => change({ ...etat, t })} />
      {etat.cas === 'chirale' && <Regle label="Écart à la condition" value={etat.m} min={0} max={1} step={0.05} onChange={(m) => change({ ...etat, m })} />}
    </>
  ),
});
