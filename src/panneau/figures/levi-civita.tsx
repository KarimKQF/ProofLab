/**
 * Trois façons de transporter un vecteur sur la sphère, le long d'un méridien puis d'un parallèle :
 * Levi-Civita ; Γ = 0 dans la carte (longitude, colatitude), qui change les longueurs ;
 * composantes Est/Nord constantes, qui garde les longueurs mais a de la torsion.
 */
import { Arrow3, Globe, Polyline3 } from '@/atlas-interactif/kit3d';
import { definir, faux, si, vrai } from '../types';
import { add3, mul3, nb, type V3 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, sphere, Toile } from '../outils3d';

type Cas = 'levi-civita' | 'carte' | 'boussole';
interface Etat {
  cas: Cas;
  /** Avancement du trajet, de 0 à 1. */
  s: number;
  /** Direction du vecteur de départ. */
  a: number;
}
const TH0 = 0.55;
const TH1 = 1.25;
const DPH = 1.7;
/** Trajet : on descend un méridien (TH0 → TH1), puis on suit un parallèle. */
const trajet = (s: number): [number, number] => (s < 0.5 ? [TH0 + (TH1 - TH0) * 2 * s, -0.4] : [TH1, -0.4 + DPH * (2 * s - 1)]);
const est = (_th: number, ph: number): V3 => [-Math.sin(ph), Math.cos(ph), 0];
const sud = (th: number, ph: number): V3 => [Math.cos(th) * Math.cos(ph), Math.cos(th) * Math.sin(ph), -Math.sin(th)];

/** Composantes (sud, est) du vecteur transporté au point s. */
export function transport({ cas, a }: Etat, s: number): [number, number] {
  const [th] = trajet(s);
  const u: [number, number] = [Math.cos(a), Math.sin(a)];
  if (cas === 'boussole') return u;
  // Γ = 0 dans la carte : la composante suivant ∂φ est constante, et |∂φ| = sin θ.
  if (cas === 'carte') return [u[0], (u[1] * Math.sin(th)) / Math.sin(TH0)];
  // Levi-Civita : rien le long d'un méridien ; rotation d'angle −cos θ Δφ le long du parallèle.
  const phi = s < 0.5 ? 0 : -Math.cos(TH1) * DPH * (2 * s - 1);
  return [u[0] * Math.cos(phi) - u[1] * Math.sin(phi), u[0] * Math.sin(phi) + u[1] * Math.cos(phi)];
}
const longueur = (e: Etat, s: number) => Math.hypot(...transport(e, s));
const L = 0.4;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const fleche = (s: number) => {
    const [th, ph] = trajet(s);
    const [x, y] = transport(etat, s);
    const p = sphere(th, ph, 1.004);
    return { p, b: add3(p, add3(mul3(sud(th, ph), x), est(th, ph), y), L) };
  };
  const pas = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1].filter((s) => s <= etat.s + 1e-9);
  const couleur = etat.cas === 'levi-civita' ? RESULTAT : FAUX;
  const f = fleche(etat.s);
  const [th, ph] = trajet(etat.s);
  return (
    <Toile
      label={`Transport d'un vecteur sur la sphère, avancement ${Math.round(100 * etat.s)} % ; longueur ${longueur(etat, etat.s).toFixed(2)}.`}
      camera={[2, 1.35, 1.5]}
      labels={[
        nom('v', add3(f.b, f.p, 0.07), 'Y', couleur),
        nom('n', [0, 0, 1.14], 'N', REPERE),
        ...(net(montre, 'repere') ? [nom('e', add3(sphere(th, ph, 1.02), est(th, ph), 0.36), 'est', AIDE)] : []),
      ]}
    >
      <Globe color={OBJET} opacity={0.26} />
      <Polyline3 points={Array.from({ length: 61 }, (_, k) => sphere(...trajet(k / 60), 1.004))} color="#e8eaef" width={1.4} />
      {pas.map((s) => {
        const q = fleche(s);
        return <Arrow3 key={s} a={q.p} b={q.b} color={s === 0 ? '#c9d1dc' : couleur} width={0.95} />;
      })}
      <Arrow3 a={f.p} b={f.b} color={couleur} width={1.7} />
      {net(montre, 'repere') && <Arrow3 a={f.p} b={add3(f.p, est(th, ph), 0.28)} color={AIDE} width={0.9} />}
    </Toile>
  );
}

const TORSION = 'ce transport garde les longueurs, mais il a de la torsion : sur la sphère, est et nord ne commutent pas';
const METRIQUE = (e: Etat) => `la longueur passe de $1$ à $${nb(longueur(e, 0.5))}$ en descendant le méridien`;
const lc = (e: Etat) => e.cas === 'levi-civita';
const general = (voir?: string) => ({ constat: () => vrai(), voir, montre: 'v' });

export default definir<Etat>({
  titre: 'transporter un vecteur sur la sphère',
  portee: 'La figure montre la sphère et trois connexions. Une connexion sert à dire quand un vecteur reste « le même » le long d’un chemin.',
  situations: [
    { id: 'levi-civita', nom: 'Levi-Civita', etat: { cas: 'levi-civita', s: 1, a: 1.1 }, voir: 'Le vecteur garde sa longueur et ne tourne que parce que la sphère est courbe.' },
    { id: 'carte', nom: '$\\Gamma=0$ dans la carte', etat: { cas: 'carte', s: 1, a: 1.1 }, voir: 'On garde les composantes en longitude et colatitude. Les parallèles s’allongent vers l’équateur : le vecteur s’allonge avec eux.' },
    { id: 'boussole', nom: 'À la boussole', etat: { cas: 'boussole', s: 1, a: 1.1 }, voir: 'On garde le même angle avec l’est. Les longueurs sont conservées, mais la torsion n’est pas nulle.' },
  ],
  lectures: {
    'levi-civita.difficile': {
      'h-g': { constat: () => vrai('la sphère, avec sa métrique usuelle'), montre: 'v' },
      'h-nabla': { montre: 'v repere', constat: (e) => si(lc(e), undefined, e.cas === 'carte' ? METRIQUE(e) : TORSION) },
      trois: { montre: 'v', constat: (e) => si(e.cas !== 'carte', 'les longueurs et les angles sont conservés', METRIQUE(e)), voir: 'Compatible avec $g$ veut dire : le transport conserve les produits scalaires.' },
      koszul: { montre: 'v repere', constat: (e) => si(lc(e), undefined, 'la formule de Koszul désigne une autre connexion que celle-ci') },
      unicite: general('Les deux autres transports perdent chacun une des deux propriétés.'),
      lin: general(),
      def: general(),
      axiomes: general(),
      torsion: general(),
      metrique: general(),
      fin: general('Une seule des trois flèches convient.'),
      'x-carte': { montre: 'v repere', constat: (e) => (e.cas === 'levi-civita' ? faux('sur ce parallèle, le vecteur transporté tourne : dans la carte, ses composantes changent') : e.cas === 'carte' ? faux(METRIQUE(e)) : faux(TORSION)) },
      'x-tenseur': { montre: 'v', constat: () => faux('il manque $2X(f)\\langle Y,Z\\rangle$ : dériver $fY$ dérive aussi $f$') },
      'x-existe': { horsFigure: 'C’est une question de logique : la formule dit ce que $\\nabla$ doit valoir si elle existe. Il reste à vérifier que l’objet ainsi défini est bien une connexion.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, a: 0.7 + 1.6 * r(), s: 1 }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Avancer sur le chemin" value={etat.s} min={0} max={1} step={0.025} onChange={(s) => change({ ...etat, s })} format={(v) => `${Math.round(100 * v)} %`} />
      <Regle label="Direction de départ" value={etat.a} min={0} max={6.28} step={0.04} onChange={(a) => change({ ...etat, a })} />
    </>
  ),
});
