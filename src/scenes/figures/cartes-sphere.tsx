/**
 * Deux cartes pour une sphère : projections stéréographiques depuis les pôles, sur le plan de
 * l'équateur. Changement de carte y ↦ y/|y|² : les deux images sont sur la même demi-droite et
 * le produit de leurs distances au centre vaut 1. Tout est exact.
 */
import { useState } from 'react';
import { Globe, ParamSurface, Point3, Polyline3, Segment3 } from '@/atlas-interactif/kit3d';
import { Choice, ClippedCurve, Dot, f2, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import type { V3 } from '@/formes/geometrie';
import { TAU } from '@/formes/surfaces';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Carte = 'nord' | 'sud';
const CARTES: { id: Carte; label: string }[] = [{ id: 'nord', label: 'Depuis le pôle nord' }, { id: 'sud', label: 'Depuis le pôle sud' }];
const RAD = Math.PI / 180;
const point = (lat: number, lon: number): V3 => [Math.cos(lat * RAD) * Math.cos(lon * RAD), Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD)];
const image = (carte: Carte, [x, y, z]: V3): P2 => (carte === 'nord' ? [x / (1 - z), y / (1 - z)] : [x / (1 + z), y / (1 + z)]);
const L = 2.6;
/** Un petit drapeau dessiné sur la sphère : on voit s'il est retourné. */
const DRAPEAU: P2[] = [[-18, 0], [18, 0], [18, 12], [4, 12], [4, 0]];
const trace = (lat: number, lon: number) =>
  DRAPEAU.flatMap(([a, b], i) => {
    const [c, d] = DRAPEAU[(i + 1) % DRAPEAU.length]!;
    return i === DRAPEAU.length - 1 ? [] : Array.from({ length: 9 }, (_, k): V3 => point(lat + a + ((c - a) * k) / 8, lon + (b + ((d - b) * k) / 8) / Math.max(0.35, Math.cos(lat * RAD))));
  });

function Feuille({ carte, lat, lon, vive }: { carte: Carte; lat: number; lon: number; vive: boolean }) {
  const p = image(carte, point(lat, lon));
  const r = Math.hypot(...p);
  const dedans = Math.max(Math.abs(p[0]), Math.abs(p[1])) < L;
  const dom: [number, number, number, number] = [-L, L, -L, L];
  const couleur = carte === 'nord' ? OBJET : RESULTAT;
  const cercle = (rayon: number) => Array.from({ length: 73 }, (_, i): P2 => [rayon * Math.cos((TAU * i) / 72), rayon * Math.sin((TAU * i) / 72)]);
  const rayons = [-60, -30, 30, 60].map((l) => Math.hypot(...image(carte, point(l, 0))));
  return (
    <Cadre titre={carte === 'nord' ? 'Depuis le pôle nord' : 'Depuis le pôle sud'} className={vive ? undefined : 'opacity-55'}>
      <Plot xDomain={[-L, L]} yDomain={[-L, L]} width={330} height={330} padding={6} grid={false} ariaLabel={dedans ? `Image du point : (${f2(p[0])} ; ${f2(p[1])})` : 'L’image du point est sortie du cadre'}>
        {rayons.map((x) => <ClippedCurve key={x} points={cercle(x)} domain={dom} color="var(--line-strong)" width={1} />)}
        {Array.from({ length: 6 }, (_, i) => i * 30).map((a) => <ClippedCurve key={a} points={Array.from({ length: 81 }, (_, i): P2 => [((i - 40) / 10) * Math.cos(a * RAD), ((i - 40) / 10) * Math.sin(a * RAD)])} domain={dom} color="var(--line)" width={1} />)}
        <ClippedCurve points={cercle(1)} domain={dom} color={BORD} width={2.2} />
        <ClippedCurve points={trace(lat, lon).map((q) => image(carte, q))} domain={dom} color={AIDE} width={2.6} />
        {dedans ? (
          <>
            <Segment a={[0, 0]} b={p} color={couleur} width={1.6} dash="4 4" />
            <Dot x={p[0]} y={p[1]} r={7} color={couleur} />
          </>
        ) : (
          <>
            <Segment a={[(1.9 * p[0]) / r, (1.9 * p[1]) / r]} b={[(2.45 * p[0]) / r, (2.45 * p[1]) / r]} color={couleur} width={3} arrow />
            <Label x={-L} y={-L} dx={8} dy={-10} text={r > 999 ? 'à l’infini' : `à la distance ${f2(r, r > 20 ? 0 : 1)}`} color={couleur} size={14} />
          </>
        )}
        <Dot x={0} y={0} r={3} color="var(--text-3)" />
      </Plot>
    </Cadre>
  );
}

export default function CartesSphere() {
  const [carte, setCarte] = useState<Carte>('nord');
  const [lat, setLat] = useState(20);
  const [lon, setLon] = useState(35);
  const put = (c: Carte, a: number, b = 35) => () => {
    setCarte(c);
    setLat(a);
    setLon(b);
  };
  const p = point(lat, lon);
  const q = image(carte, p);
  const [rn, rs] = [Math.hypot(...image('nord', p)), Math.hypot(...image('sud', p))];
  const pole: V3 = [0, 0, carte === 'nord' ? 1 : -1];
  const loin = Math.hypot(...q) > 2.55;
  // Rayon de projection, arrêté au bord du plan dessiné.
  const bout: V3 = loin ? [(2.55 * q[0]) / Math.hypot(...q), (2.55 * q[1]) / Math.hypot(...q), 0] : [q[0], q[1], 0];
  const fin: V3 = loin ? [pole[0] + (p[0] - pole[0]) * 2.4, pole[1] + (p[1] - pole[1]) * 2.4, pole[2] + (p[2] - pole[2]) * 2.4] : bout;
  const couleur = carte === 'nord' ? OBJET : RESULTAT;
  const monter = <Reglage label="Latitude du point" value={lat} min={-89} max={89} step={1} onChange={setLat} format={(v) => `${Math.round(v)}°`} duree={4000} />;
  const tourner = <Reglage label="Longitude" value={lon} min={0} max={360} step={1} onChange={setLon} format={(v) => `${Math.round(v)}°`} duree={4000} />;
  const choisir = <Choice name="Carte" value={carte} onChange={setCarte} options={CARTES} />;

  return (
    <GuidedScene
      id="cartes-sphere"
      figure={
        <div className="grid grid-cols-[minmax(0,1fr)_128px] items-start gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,clamp(200px,29vh,290px))]">
          <Toile3D
            hauteur="var(--h-haute)"
            etroit={1.2}
            label={`Projection depuis le pôle ${carte} : le point de latitude ${lat} degrés a son image à la distance ${f2(Math.hypot(...q))} du centre`}
            camera={[2.9, -3.3, 2.0]}
            labels={[
              { id: 'N', p: [0, 0, carte === 'nord' ? 1.08 : -1.12], text: carte === 'nord' ? 'N' : 'S', color: couleur },
              { id: 'x', p: [p[0] * 1.06, p[1] * 1.06, p[2] * 1.06], text: 'x', color: 'var(--text)' },
              { id: 'y', p: loin ? [9, 9, 9] : bout, text: 'y', color: couleur },
            ]}
          >
            <Globe r={1} color={OBJET} opacity={0.3} />
            <ParamSurface f={(r, a) => [r * Math.cos(a), r * Math.sin(a), 0]} u={[0, 2.55, 1]} v={[0, TAU, 72]} color="#8d99ab" opacity={0.16} deps={[]} />
            <Polyline3 points={Array.from({ length: 73 }, (_, i) => [Math.cos((TAU * i) / 72), Math.sin((TAU * i) / 72), 0])} color={BORD} width={1.1} />
            <Polyline3 points={trace(lat, lon).map((v) => [v[0] * 1.004, v[1] * 1.004, v[2] * 1.004])} color={AIDE} width={1.3} />
            <Segment3 a={pole} b={fin} color={couleur} width={0.8} />
            <Point3 p={pole} color={couleur} size={0.045} />
            <Point3 p={p} color="#e8eaef" size={0.055} />
            {!loin && <Point3 p={bout} color={couleur} size={0.055} />}
          </Toile3D>
          <div className="grid gap-3">
            <Feuille carte="nord" lat={lat} lon={lon} vive={carte === 'nord'} />
            <Feuille carte="sud" lat={lat} lon={lon} vive={carte === 'sud'} />
          </div>
        </div>
      }
      readings={[
        { label: 'Distances au centre', value: `$${f2(rn)}\\;\\text{et}\\;${f2(rs)}$`.replace(/(\d),(\d)/g, '$1{,}$2'), status: 'exact' },
        { label: 'Leur produit', value: `$${f2(rn * rs)}$`, status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, en l’étirant assez', 'Non, il manquera toujours au moins un point', 'Oui, sauf l’équateur'],
          ok: 1,
          why: 'Une seule feuille ne suffit jamais. Deux feuilles suffisent, et là où elles se recouvrent on passe de l’une à l’autre par une formule lisse.',
        },
        {
          kind: 'geste',
          ask: 'Monte le point vers le pôle nord. Où part son image ?',
          enter: put('nord', 20),
          controls: monter,
          done: carte === 'nord' && lat >= 80,
          seen: 'Elle s’enfuit. Le pôle nord lui-même n’a pas d’image : cette carte montre toute la sphère, sauf un point.',
        },
        {
          kind: 'geste',
          ask: 'Garde ce point près du pôle, et change de carte.',
          enter: put('nord', 84),
          controls: choisir,
          done: carte === 'sud',
          seen: 'Projeté depuis le sud, le pôle nord tombe au centre. À elles deux, les cartes couvrent toute la sphère.',
        },
        {
          kind: 'geste',
          ask: 'Promène le point loin des pôles, et compare ses deux images.',
          enter: put('sud', 10, 60),
          controls: (
            <>
              {monter}
              {tourner}
            </>
          ),
          done: Math.abs(lat) <= 70 && (Math.abs(lat - 10) >= 15 || Math.abs(lon - 60) >= 40),
          seen: 'Même direction, et des distances inverses l’une de l’autre : leur produit reste $1$. Le drapeau, lui, est retourné d’une carte à l’autre.',
        },
        {
          kind: 'formule',
          enter: put('nord', 25, 40),
          intro: 'Passer d’une carte à l’autre est un vrai calcul, sans la sphère :',
          formula: `${col(RESULTAT, 'y\'')}=\\frac{${col(OBJET, 'y')}}{|${col(OBJET, 'y')}|^2}\\qquad(y\\neq0)`,
          legend: [
            { color: OBJET, text: 'L’image du point dans la carte faite depuis le nord.' },
            { color: RESULTAT, text: 'Son image dans la carte faite depuis le sud.' },
            { color: BORD, text: 'Le cercle $|y|=1$ est l’équateur : c’est là que les deux images coïncident.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Une variété, c’est cela : des cartes qui couvrent tout, et des changements de carte lisses. Pour la sphère on peut aussi s’en passer : c’est le niveau $\\{|x|^2=1\\}$, et $1$ est une valeur régulière.',
          limits: 'Qu’une carte unique soit impossible ne se voit pas ici. L’argument est la compacité : une carte globale enverrait la sphère, compacte, sur un ouvert non vide de $\\mathbb R^2$, qui ne peut pas être compact.',
        },
      ]}
      libre={
        <>
          {choisir}
          {monter}
          {tourner}
        </>
      }
    />
  );
}
