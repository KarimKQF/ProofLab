/**
 * Fibration de Hopf : à chaque point de S², un cercle de S³, dessiné par projection
 * stéréographique. Fibre de b : {q ∈ S³ : q k q⁻¹ = b}, soit q₀·e^{kt}. Deux fibres distinctes
 * sont enlacées ; celles d'un parallèle balayent un tore. Tout est exact.
 */
import { useMemo, useState } from 'react';
import { Globe, ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import type { V3 } from '@/formes/geometrie';
import { TAU } from '@/formes/surfaces';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, lignes, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';
import { quatMul, type Quat } from '../math';

const RAD = Math.PI / 180;
const base = (th: number, ph: number): V3 => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)];
/** Quaternion envoyant k sur b(θ, φ) : rotation d'angle φ autour de k après rotation d'angle θ autour de j. */
const releve = (th: number, ph: number): Quat => quatMul([Math.cos(ph / 2), 0, 0, Math.sin(ph / 2)], [Math.cos(th / 2), 0, Math.sin(th / 2), 0]);
/** Point de la fibre, puis son image dans R³ par projection depuis (0, 0, 0, 1) ∈ S³ ⊂ R⁴. */
export const fibre = (th: number, ph: number, t: number): V3 => {
  const [w, x, y, z] = quatMul(releve(th, ph), [Math.cos(t), 0, 0, Math.sin(t)]);
  // Coordonnées (w, z, x, y) : la fibre du pôle nord est le cercle unité horizontal, celle du pôle sud est l'axe.
  const d = 1 - y;
  return [w / d, z / d, x / d];
};
const COUPE = 3.4;
/** Fibre tracée ; une fibre passant près du centre de projection sort du cadre et est coupée. */
function trace(th: number, ph: number): V3[][] {
  const morceaux: V3[][] = [[]];
  for (let i = 0; i <= 240; i++) {
    const p = fibre(th, ph, (TAU * i) / 240);
    if (Number.isFinite(p[0]) && Math.hypot(...p) < COUPE) morceaux.at(-1)!.push(p);
    else if (morceaux.at(-1)!.length) morceaux.push([]);
  }
  return morceaux.filter((m) => m.length > 1);
}
const P = { th: 70 * RAD, ph: -25 * RAD };

export default function Hopf() {
  const [th, setTh] = useState(70);
  const [ph, setPh] = useState(120);
  const [part, setPart] = useState(0);
  const put = (a: number, b: number, c: number) => () => {
    setTh(a);
    setPh(b);
    setPart(c);
  };
  const [a, b] = [th * RAD, ph * RAD];
  const q = useMemo(() => trace(a, b), [a, b]);
  const fixe = useMemo(() => trace(P.th, P.ph), []);
  const N = 22;
  const combien = Math.round(part * N);
  const balayage = useMemo(() => Array.from({ length: combien }, (_, k) => trace(a, b + (TAU * (k + 1)) / N)), [a, b, combien]);
  const confondus = Math.hypot(...base(a, b).map((x, i) => x - base(P.th, P.ph)[i]!)) < 0.05;

  const hauteur = <Reglage label="Colatitude du point orange" value={th} min={12} max={168} step={1} onChange={setTh} format={(x) => `${Math.round(x)}°`} duree={4200} />;
  // En mode libre le point orange peut rejoindre le violet : les deux cercles se confondent.
  const tourner = (max: number) => <Reglage label="Longitude du point orange" value={ph} min={0} max={max} step={1} onChange={setPh} format={(x) => `${Math.round(x)}°`} duree={4200} />;
  const balayer = <Reglage label="Part du parallèle parcourue" value={part} min={0} max={1} onChange={setPart} format={(x) => `${Math.round(100 * x)} %`} duree={3600} />;

  return (
    <GuidedScene
      id="hopf"
      figure={
        <div className="grid grid-cols-[118px_minmax(0,1fr)] items-start gap-3 md:grid-cols-[minmax(0,230px)_minmax(0,1fr)]">
          <Cadre titre="Un point de S², un cercle">
            <Toile3D hauteur="clamp(96px, 23vh, 210px)" outils={false} etroit={1} label={`Point orange à la colatitude ${th} degrés, longitude ${ph} degrés`} camera={[2.0, -2.0, 1.5]}>
              <Globe r={0.95} color={OBJET} opacity={0.35} />
              {part > 0 && <Polyline3 points={Array.from({ length: 61 }, (_, i) => base(a, b + (TAU * part * i) / 60).map((x) => 0.955 * x) as V3)} color={AIDE} width={1.4} />}
              <Point3 p={base(a, b).map((x) => 0.96 * x) as V3} color={RESULTAT} size={0.085} />
              <Point3 p={base(P.th, P.ph).map((x) => 0.96 * x) as V3} color={BORD} size={0.085} />
            </Toile3D>
          </Cadre>
          <Toile3D label={`Deux cercles ${confondus ? 'confondus' : 'enlacés'} de la sphère de dimension trois, projetés dans l’espace`} camera={[4.1, -4.4, 3.6]} etroit={1}>
            <ParamSurface f={(r, s) => [r * Math.cos(s), r * Math.sin(s), 0]} u={[0, 1, 1]} v={[0, TAU, 72]} color="#8d99ab" opacity={0.1} deps={[]} />
            {balayage.flatMap((ms, k) => ms.map((m, i) => <Polyline3 key={`${k}-${i}`} points={m} color={AIDE} width={0.7} />))}
            {fixe.map((m, i) => <Polyline3 key={`p${i}`} points={m} color={BORD} width={3.2} />)}
            {q.map((m, i) => <Polyline3 key={`q${i}`} points={m} color={RESULTAT} width={3.2} />)}
          </Toile3D>
        </div>
      }
      readings={[{ label: 'Points de $S^2$', value: confondus ? 'confondus : un seul cercle' : 'distincts : deux cercles disjoints', status: 'exact' }]}
      note="À droite, l’espace est la sphère $S^3$ vue par projection stéréographique : les cercles y restent des cercles, mais leurs tailles sont déformées."
      steps={[
        {
          kind: 'predire',
          choices: ['Ils sont séparés : on peut les écarter', 'Ils sont enlacés, comme deux maillons', 'Ils se coupent en deux points'],
          ok: 1,
          why: 'Enlacés, toujours, et exactement une fois. C’est ce qui empêche de voir $S^3$ comme un simple empilement de cercles au-dessus d’une sphère.',
        },
        {
          kind: 'geste',
          ask: 'Déplace le point orange sur la petite sphère. Son cercle le suit.',
          enter: put(70, 120, 0),
          controls: (
            <>
              {tourner(300)}
              {hauteur}
            </>
          ),
          done: Math.abs(th - 70) + Math.abs(ph - 120) >= 40,
          seen: 'Le cercle orange change de taille et de place, mais il traverse toujours une fois le cercle violet, sans jamais le toucher.',
        },
        {
          kind: 'geste',
          ask: 'Fais parcourir au point tout son parallèle.',
          enter: put(70, 120, 0),
          controls: balayer,
          done: part >= 0.97,
          seen: 'Les cercles balayent un tore, sans se croiser. À chaque parallèle de la petite sphère, son tore.',
        },
        {
          kind: 'geste',
          ask: 'Rapproche le parallèle d’un pôle. Que devient le tore ?',
          enter: put(70, 120, 1),
          controls: hauteur,
          done: th <= 25 || th >= 155,
          seen: 'Il s’amincit autour d’un seul cercle, ou il s’enfle jusqu’à entourer un axe. Les deux pôles donnent les deux âmes de ces tores emboîtés.',
        },
        {
          kind: 'formule',
          enter: put(60, 100, 0.5),
          intro: 'Un point de $S^3$ est un quaternion unitaire $q$. Il fait tourner l’axe vertical :',
          formula: lignes(`${col(BORD, 'S^3')}\\ni q\\;\\longmapsto\\;${col(OBJET, 'q\\,k\\,q^{-1}')}\\in S^2`, `${col(RESULTAT, 'q\\,e^{tk}')}\\text{ a la même image que }q`),
          legend: [
            { color: BORD, text: 'Les quaternions unitaires, c’est-à-dire le groupe $SU(2)$.' },
            { color: OBJET, text: 'L’image de l’axe $k$ par la rotation associée à $q$.' },
            { color: RESULTAT, text: 'Tourner d’abord autour de $k$ ne change rien à l’image : la fibre est un cercle.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'C’est la relation orbite–stabilisateur : $SU(2)$ agit sur la sphère, l’orbite de $k$ est $S^2$ tout entière, son stabilisateur est un cercle. Donc $S^2=SU(2)/U(1)$.',
          limits: 'Que deux cercles soient enlacés se calcule par un nombre d’enlacement : la figure le suggère, elle ne le démontre pas. Et $S^3$ est en dimension 4 : on n’en voit qu’une projection.',
        },
      ]}
      libre={
        <>
          {tourner(360)}
          {hauteur}
          {balayer}
        </>
      }
    />
  );
}
