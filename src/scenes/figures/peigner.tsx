/**
 * Peigner une sphère, puis un tore. Trois champs exacts sur la sphère : rotation (deux zéros
 * d'indice 1), coulée d'un pôle à l'autre (deux zéros d'indice 1), champ constant de la carte
 * stéréographique (un seul zéro, d'indice 2). Le tore porte un champ sans zéro.
 */
import { useMemo, useState } from 'react';
import { Globe, ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { Choice } from '@/atlas-interactif/kit2d';
import { Aiguilles3, Lignes3, type Aiguille } from '@/formes/relief';
import { quadrillage, type V3 } from '@/formes/geometrie';
import { TAU, tore } from '@/formes/surfaces';
import { add3, mul3, unit3 } from '@/panneau/geometrie';
import { GuidedScene } from '../GuidedScene';
import { AIDE, col, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Coiffure = 'tourner' | 'couler' | 'epi' | 'tore';
const COIFFURES: { id: Coiffure; label: string }[] = [
  { id: 'tourner', label: 'Tourner' },
  { id: 'couler', label: 'Couler' },
  { id: 'epi', label: 'Un seul épi' },
  { id: 'tore', label: 'Sur un tore' },
];
const CHEVEU = '#e8c04a';

/** Champ tangent en p (sphère unité), de norme ≤ 1. */
function champ(c: Coiffure, p: V3): V3 {
  if (c === 'tourner') return [-p[1], p[0], 0];
  if (c === 'couler') return add3([0, 0, 1], p, -p[2]);
  // Moitié du champ constant e₁ de la carte faite depuis le pôle nord : norme (1 − z)/2, nulle au seul pôle nord.
  const d = 1 - p[2];
  if (d < 1e-9) return [0, 0, 0];
  const [u, v] = [p[0] / d, p[1] / d];
  const D = 1 + u * u + v * v;
  return [(1 - u * u + v * v) / (D * D), (-2 * u * v) / (D * D), (2 * u) / (D * D)];
}
/** Points bien répartis sur la sphère (spirale de Fibonacci). */
const POINTS: V3[] = Array.from({ length: 230 }, (_, i) => {
  const z = 1 - (2 * i + 1) / 230;
  const a = i * Math.PI * (3 - Math.sqrt(5));
  const r = Math.sqrt(1 - z * z);
  return [r * Math.cos(a), r * Math.sin(a), z];
});
const T = tore(1, 0.42);
/** Le zéro qu'on entoure : toujours le pôle nord. Repère direct (e₁, e₂) vu de l'extérieur. */
const RAYON = 0.42;
const autour = (t: number): V3 => [Math.sin(RAYON) * Math.cos(TAU * t), Math.sin(RAYON) * Math.sin(TAU * t), Math.cos(RAYON)];
/** Nombre de tours du champ quand on fait la fraction t du cercle, dans la carte vue d'au-dessus. */
export function toursDuChamp(c: Coiffure, t: number): number {
  if (c === 'tore') return 0;
  const n = 240;
  let total = 0;
  let avant: number | null = null;
  for (let i = 0; i <= Math.round(n * t); i++) {
    const v = champ(c, autour(i / n));
    const a = Math.atan2(v[1], v[0]);
    if (avant !== null) total += Math.atan2(Math.sin(a - avant), Math.cos(a - avant));
    avant = a;
  }
  return total / TAU;
}

export default function Peigner() {
  const [c, setC] = useState<Coiffure>('tourner');
  const [t, setT] = useState(0);
  const put = (x: Coiffure, s = 0) => () => {
    setC(x);
    setT(s);
  };
  const surTore = c === 'tore';
  const cheveux = useMemo((): Aiguille[] => {
    if (surTore) {
      return Array.from({ length: 34 * 13 }, (_, i) => {
        const u = (TAU * (Math.floor(i / 13) + (i % 13) / 13)) / 34;
        const v = (TAU * (i % 13)) / 13;
        const p = T(u, v);
        const d: V3 = [-Math.sin(u), Math.cos(u), 0];
        return { p, d: mul3(d, 0.19) };
      });
    }
    return POINTS.map((p) => ({ p: mul3(p, 1.004), d: mul3(champ(c, p), 0.24) }));
  }, [c, surTore]);
  const zeros: V3[] = surTore ? [] : c === 'epi' ? [[0, 0, 1]] : [[0, 0, 1], [0, 0, -1]];
  const tours = toursDuChamp(c, t);
  const ici = autour(t);
  const v = champ(c, ici);
  const quad = useMemo(() => quadrillage(T, [0, TAU], [0, TAU], 24, 10), []);
  const indice = surTore ? '0' : c === 'epi' ? '2' : '1 + 1';

  const coiffer = <Choice name="Coiffure" value={c} onChange={(x) => put(x)()} options={COIFFURES} />;
  const sphereSeule = <Choice name="Coiffure" value={c} onChange={(x) => put(x)()} options={COIFFURES.slice(0, 3)} />;
  const entourer = <Reglage label="Faire le tour de l’épi" value={t} min={0} max={1} onChange={setT} format={(x) => `${Math.round(100 * x)} %`} duree={5000} />;
  const nTours = Math.abs(tours) < 0.02 ? '0' : tours.toFixed(1).replace('.', ',').replace(',0', '');

  return (
    <GuidedScene
      id="peigner"
      figure={
        <Toile3D
          label={surTore ? 'Tore peigné sans épi' : `Sphère peignée : ${zeros.length} épi${zeros.length > 1 ? 's' : ''}`}
          camera={[2.1, -2.3, 2.35]}
          etroit={1.2}
          labels={zeros.map((z, i) => ({ id: `z${i}`, p: mul3(z, 1.12), text: 'épi', color: RESULTAT }))}
        >
          {surTore ? (
            <>
              <ParamSurface f={T} u={[0, TAU, 90]} v={[0, TAU, 36]} color={OBJET} opacity={0.55} deps={[]} />
              <Lignes3 lignes={quad} color="#dfe9f7" opacity={0.18} />
            </>
          ) : (
            <Globe r={0.995} color={OBJET} opacity={0.55} lines={false} />
          )}
          <Aiguilles3 liste={cheveux} color={CHEVEU} />
          {zeros.map((z, i) => <Point3 key={i} p={z} color={RESULTAT} size={0.06} />)}
          {!surTore && t > 0 && (
            <>
              <Polyline3 points={Array.from({ length: 61 }, (_, i) => mul3(autour(i / 60), 1.01))} color={AIDE} width={0.9} />
              <Aiguilles3 liste={[{ p: mul3(ici, 1.015), d: mul3(unit3(v), 0.42) }]} color={RESULTAT} largeur={0.045} />
              <Point3 p={mul3(ici, 1.015)} color={RESULTAT} size={0.045} />
            </>
          )}
        </Toile3D>
      }
      readings={[
        { label: 'Épis', value: String(zeros.length), status: 'exact' },
        ...(surTore || t === 0 ? [] : [{ label: 'Tours du cheveu orange', value: nTours, status: 'exact' as const }]),
        { label: 'Total des indices', value: indice, status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, en choisissant bien la coiffure', 'Non, il restera toujours au moins un épi', 'Oui, mais seulement sur une très grande sphère'],
          ok: 1,
          why: 'On peut réduire à un seul épi, jamais à zéro. Et l’épi unique compte double : le total des tours vaut toujours $2$.',
        },
        {
          kind: 'geste',
          ask: 'Cherche la coiffure qui a le moins d’épis.',
          enter: put('tourner'),
          controls: sphereSeule,
          done: c === 'epi',
          seen: 'Un seul épi, au pôle nord. Impossible de faire mieux sur une sphère.',
        },
        {
          kind: 'geste',
          ask: 'Fais le tour de cet épi en regardant le cheveu orange. Combien de tours fait-il sur lui-même ?',
          enter: put('epi'),
          controls: entourer,
          done: c === 'epi' && t >= 0.98,
          seen: 'Deux tours. Autour d’un épi des autres coiffures, le cheveu n’en fait qu’un : deux épis simples, ou un épi double.',
        },
        {
          kind: 'geste',
          ask: 'Passe au tore.',
          enter: put('tourner'),
          controls: coiffer,
          done: surTore,
          seen: 'Aucun épi : tous les cheveux suivent le grand tour. Le total des indices vaut $0$.',
        },
        {
          kind: 'formule',
          enter: put('epi', 1),
          intro: 'Le total ne dépend pas de la coiffure, seulement de la surface :',
          formula: `\\sum_{X(p)=0}${col(RESULTAT, '\\operatorname{ind}_p(X)')}=${col(OBJET, '\\chi(M)')}`,
          legend: [
            { color: RESULTAT, text: 'L’indice d’un épi : le nombre de tours du champ quand on en fait le tour.' },
            { color: OBJET, text: 'La caractéristique d’Euler : $2$ pour la sphère, $0$ pour le tore.' },
            { color: CHEVEU, text: 'Un champ sans zéro n’est donc possible que si $\\chi(M)=0$.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Un groupe de Lie se peigne toujours : on choisit un vecteur en l’identité, et on le transporte partout par multiplication à gauche. La sphère $S^2$ n’est donc pas un groupe de Lie, alors que $S^3=SU(2)$ en est un.',
          limits: 'Trois coiffures ratées ne prouvent rien. C’est le théorème de Poincaré–Hopf, admis dans le jeu, qui dit que toutes échouent sur la sphère.',
        },
      ]}
      libre={
        <>
          {coiffer}
          {!surTore && entourer}
        </>
      }
    />
  );
}
