/**
 * Une solution de Dψ = 0 sur le disque est déterminée par la moitié P₊ψ de sa valeur au bord. Les
 * deux moitiés ont toujours la même taille totale : quand la première s'annule, l'autre aussi, et
 * les composantes de ψ, harmoniques, s'aplatissent avec elles.
 */
import { Curve, f2, Segment } from '@/atlas-interactif/kit2d';
import { ParamSurface, Polyline3 } from '@/atlas-interactif/kit3d';
import { alea, memo } from '../alea';
import { Aire, courbe, integrale, Nom, Pile } from '../communs';
import type { Cx } from '../fourier';
import { nb, type V3 } from '../geometrie';
import { AIDE, Graphe, Legende, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile } from '../outils3d';
import { carre, cis, conj, fois, moities, plus, type Champ } from '../spineurs';
import { definir, faux, si, vrai } from '../types';

type Cas = 'solution' | 'constante' | 'source';
interface Etat { cas: Cas; amp: number; t: number; graine: number }

const TOUR = 2 * Math.PI;
/** Taille de P₊ψ quand la réglette est à 1. */
const champ = memo((cas: Cas, amp: number, graine: number): Champ => {
  // Dψ = (2i, 0) : la moitié P₊ψ est nulle au bord, et l'autre non.
  if (cas === 'source') return (x, y) => [[amp, 0], [amp * y, -amp * x]];
  if (cas === 'constante') return () => [[amp, 0], [0, 0]];
  const r = alea(57 * graine + 11);
  const c = [0.75, 0.6, 0.45, 0.6, 0.45, 0.3].map((k): Cx => fois([amp * k * (0.6 + 0.4 * r()), 0], cis(TOUR * r())));
  return (x, y) => {
    const z: Cx = [x, y];
    const z2 = fois(z, z);
    return [plus(plus(c[0]!, fois(c[1]!, z)), fois(c[2]!, z2)), plus(plus(c[3]!, fois(c[4]!, conj(z))), fois(c[5]!, conj(z2)))];
  };
});
const psi = (e: Etat) => champ(e.cas, e.amp, e.graine);
const deux = (e: Etat, t: number) => moities(t, psi(e)(Math.cos(t), Math.sin(t)));
const totaux = memo((cas: Cas, amp: number, graine: number): [number, number] => {
  const e: Etat = { cas, amp, graine, t: 0 };
  return [integrale((t) => deux(e, t)[0], 0, TOUR, 128), integrale((t) => deux(e, t)[1], 0, TOUR, 128)];
});
const T = (e: Etat) => totaux(e.cas, e.amp, e.graine);
const nulle = (e: Etat) => T(e)[0] + T(e)[1] < 1e-9;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, amp, graine, t } = etat;
  const deps = [cas, amp, graine];
  const [p, m] = T(etat);
  const [a, b] = deux(etat, t);
  const surface = (j: 0 | 1) => (r: number, th: number): V3 => { const [x, y] = [r * Math.cos(th), r * Math.sin(th)]; return [x, y, 0.62 * psi(etat)(x, y)[j][0]]; };
  const cercle = (j: 0 | 1) => Array.from({ length: 97 }, (_, i) => surface(j)(1, (TOUR * i) / 96));
  const vus = net(montre, 'membranes');
  const haut = cas === 'solution' ? 2.3 : 2.3;
  return (
    <Pile>
      <Toile label="Parties réelles des deux composantes de ψ, au-dessus du disque." camera={[2.1, -2.7, 1.7]} labels={nulle(etat) ? [nom('z', [0, 0, 0.08], 'ψ = 0', OBJET)] : [nom('p', surface(0)(1, 0.5), 'ψ⁺', OBJET), nom('m', surface(1)(1, 3.4), 'ψ⁻', AIDE)]}>
        <ParamSurface f={(r, th) => [r * Math.cos(th), r * Math.sin(th), 0]} u={[0, 1, 2]} v={[0, TOUR, 72]} color={REPERE} opacity={0.12} deps={[]} />
        <Polyline3 points={Array.from({ length: 97 }, (_, i): V3 => [Math.cos((TOUR * i) / 96), Math.sin((TOUR * i) / 96), 0])} color={REPERE} width={2.6} />
        <ParamSurface f={surface(0)} u={[0, 1, 22]} v={[0, TOUR, 72]} color={OBJET} opacity={vus ? 0.62 : 0.2} deps={deps} />
        <ParamSurface f={surface(1)} u={[0, 1, 22]} v={[0, TOUR, 72]} color={AIDE} opacity={vus ? 0.5 : 0.16} deps={deps} />
        <Polyline3 points={cercle(0)} color={OBJET} width={2.2} />
        <Polyline3 points={cercle(1)} color={AIDE} width={2.2} />
      </Toile>
      <Graphe x={[0, TOUR]} y={[0, haut]} hauteur={210} titre="les deux moitiés de ψ, le long du bord" gradue={[[0, '0'], [Math.PI / 2, 'π/2'], [Math.PI, 'π'], [1.5 * Math.PI, '3π/2'], [TOUR, '2π']]} label="Carré des deux moitiés du spineur le long du bord.">
        <Partie montre={montre} cles="plus"><Aire points={courbe((s) => Math.min(haut, deux(etat, s)[0]), 0, TOUR, 160)} color={RESULTAT} /><Curve points={courbe((s) => deux(etat, s)[0], 0, TOUR, 160)} color={RESULTAT} width={2.6} /></Partie>
        <Partie montre={montre} cles="moins"><Aire points={courbe((s) => Math.min(haut, deux(etat, s)[1]), 0, TOUR, 160)} color={AIDE} /><Curve points={courbe((s) => deux(etat, s)[1], 0, TOUR, 160)} color={AIDE} width={2.6} /></Partie>
        <Segment a={[t, 0]} b={[t, 1.6]} color="var(--line-strong)" width={1.2} dash="4 4" />
        <Nom montre={montre} cle="plus moins" x={t} y={1.62} dx={t > 3.6 ? -8 : 8} anchor={t > 3.6 ? 'end' : 'start'} text={`${f2(a)} et ${f2(b)}`} size={15} color="var(--text-2)" />
      </Graphe>
      <Legende montre={montre} items={[{ cle: 'plus', nom: '$\\int_\\Sigma|P_+\\psi|^2$ :', valeur: f2(p, 3), color: RESULTAT }, { cle: 'moins', nom: '$\\int_\\Sigma|P_-\\psi|^2$ :', valeur: f2(m, 3), color: AIDE }]} />
    </Pile>
  );
}

const paireDeNombres = (e: Etat) => `$${nb(T(e)[0], 3)}$ et $${nb(T(e)[1], 3)}$`;
export default definir<Etat>({
  titre: 'une moitié entraîne l’autre',
  portee: 'Le domaine est le disque unité du plan. Une solution de $D\\psi=0$ y est un couple formé d’une fonction holomorphe et d’une antiholomorphe ; on dessine leurs parties réelles.',
  situations: [
    { id: 'nulle', nom: '$P_+\\psi=0$', etat: { cas: 'solution', amp: 0, t: 1, graine: 4 }, voir: 'Tout est plat. Remonte la réglette : dès que la première moitié revient au bord, la seconde et l’intérieur reviennent avec elle.' },
    { id: 'libre', nom: 'Bord quelconque', etat: { cas: 'solution', amp: 1, t: 1, graine: 4 }, voir: 'Les deux moitiés n’ont pas le même profil, mais elles ont la même aire. Baisse la réglette : tout s’aplatit ensemble.' },
    { id: 'constante', nom: 'Spineur constant', etat: { cas: 'constante', amp: 1, t: 1, graine: 1 }, voir: 'Un spineur constant vérifie $D\\psi=0$ sans être nul : sans donnée au bord, on ne peut rien conclure.' },
    { id: 'source', nom: '$D\\psi\\ne0$', etat: { cas: 'source', amp: 1, t: 1, graine: 1 }, voir: 'Ici $P_+\\psi=0$ au bord, mais $D\\psi\\ne0$ : la seconde moitié n’est plus entraînée, et $\\psi$ n’est pas nul.' },
  ],
  lectures: {
    'conditions-bord.difficile': {
      'h-psi': { montre: 'membranes', constat: (e) => si(e.cas !== 'source' || e.amp === 0, undefined, `$|D\\psi|=${nb(2 * e.amp)}$`) },
      'h-s': { montre: 'plus moins', constat: () => vrai() },
      proj: { montre: 'plus moins', constat: () => vrai(), voir: 'En chaque point, $|\\psi|^2$ est la somme des deux hauteurs.' },
      forme: { montre: 'plus moins', constat: (e) => vrai(`en $\\theta=${nb(e.t)}$ : $-i\\,(${nb(deux(e, e.t)[0])}-${nb(deux(e, e.t)[1])})$`) },
      green: { montre: 'membranes', constat: (e) => si(Math.abs(T(e)[0] - T(e)[1]) < 1e-6, undefined, `$\\int_\\Sigma\\langle\\nu\\cdot\\psi,\\psi\\rangle=${nb(T(e)[1] - T(e)[0])}\\,i$`) },
      egal: { montre: 'plus moins', constat: (e) => si(Math.abs(T(e)[0] - T(e)[1]) < 1e-6, `$${nb(T(e)[0], 3)}$ des deux côtés`, paireDeNombres(e)), voir: 'Les deux aires colorées sont égales, quel que soit le profil des courbes.' },
      'h-bord': { montre: 'plus', constat: (e) => si(T(e)[0] < 1e-9, undefined, `$\\int_\\Sigma|P_+\\psi|^2=${nb(T(e)[0], 3)}$`) },
      bord0: { montre: 'plus moins', constat: (e) => si(nulle(e), undefined, `$\\int_\\Sigma|\\psi|^2=${nb(T(e)[0] + T(e)[1], 3)}$`) },
      harm: { montre: 'membranes', constat: () => vrai(), voir: 'Une surface harmonique est tendue sur son bord : ni bosse ni creux à l’intérieur.' },
      fin: { montre: 'membranes', constat: (e) => si(nulle(e), undefined, `au centre : $|\\psi|=${nb(Math.sqrt(carre(psi(e)(0, 0))))}$`) },
      'x-sym': { montre: 'moins', constat: (e) => (e.cas === 'source' && e.amp > 0 ? faux(`ici $P_+\\psi=0$, et avec $\\varphi=\\psi$ le terme de bord vaut $i\\int_\\Sigma|\\psi|^2=${nb(T(e)[1])}\\,i$`) : null) },
      'x-anti': { montre: 'plus moins', constat: () => faux('$s\\,\\nu\\cdot=\\nu\\cdot s=-i$ : ils commutent') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, graine: 1 + Math.floor(900 * r()), t: TOUR * r(), amp: e.amp === 0 ? 0 : 0.5 + 0.5 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label={etat.cas === 'source' ? 'Taille de $D\\psi$' : 'Taille de $P_+\\psi$ au bord'} value={etat.amp} min={0} max={1} step={0.05} onChange={(amp) => change({ ...etat, amp })} />
      <Regle label="Point du bord $\theta$" value={etat.t} min={0} max={6.28} step={0.04} onChange={(t) => change({ ...etat, t })} />
    </>
  ),
});
