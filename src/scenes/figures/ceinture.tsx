/**
 * La ceinture. Un ruban relie un mur à un cube. Au rayon r, le ruban est l'image du ruban
 * plat par une rotation γ(t(r)) : chaque étape est donc un vrai plongement (la sphère de
 * rayon r tourne en bloc), et le passage « autour du cube » est une homotopie exacte.
 */
import { useMemo, useState } from 'react';
import { ParamSurface } from '@/atlas-interactif/kit3d';
import { Curve, Dot, f2, Label, Plot, Segment } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, Cadre, col, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';
import { ceinture, quatVec, type V3 } from '../math';

const R1 = 3.3;
const R0 = 0.55;
const W = 0.34;
const lisse = (k: number) => k * k * (3 - 2 * k);
const tDe = (r: number) => lisse(Math.min(1, Math.max(0, (R1 - r) / (R1 - R0))));
const deg = (v: number) => `${Math.round(v)}°`;

const AVANT: [number, number, number] = [0.29, 0.53, 0.82];
const AVANT_BORD: [number, number, number] = [0.13, 0.3, 0.55];
const ARRIERE: [number, number, number] = [0.86, 0.9, 0.96];
const ARRIERE_BORD: [number, number, number] = [0.55, 0.62, 0.74];

/** Une face du ruban, décalée d'un cheveu le long de sa normale. */
function Face({ theta, s, side }: { theta: number; s: number; side: 1 | -1 }) {
  const f = useMemo(
    () => (r: number, v: number): V3 => quatVec(ceinture(theta, s, tDe(r)), [-r, W * v, 0.012 * side]),
    [theta, s, side],
  );
  const [a, b] = side === 1 ? [AVANT, AVANT_BORD] : [ARRIERE, ARRIERE_BORD];
  return <ParamSurface f={f} u={[R0 - 0.1, R1, 170]} v={[-1, 1, 10]} color={OBJET} colorAt={(_, v) => (Math.abs(v) > 0.85 ? b : a)} opacity={1} deps={[f]} />;
}

function Cube({ theta }: { theta: number }) {
  const [w, x, y, z] = ceinture(theta, 0, 1);
  const faces = ['#d9dfe9', '#d9dfe9', AIDE, '#d9dfe9', RESULTAT, '#d9dfe9'];
  return (
    <mesh quaternion={[x, y, z, w]}>
      <boxGeometry args={[0.95, 0.95, 0.95]} />
      {faces.map((c, i) => (
        <meshStandardMaterial key={i} attach={`material-${i}`} color={c} roughness={0.7} />
      ))}
    </mesh>
  );
}

/** Partie réelle du quaternion relevé, du mur au cube. */
function Releve({ theta, s }: { theta: number; s: number }) {
  const points = Array.from({ length: 161 }, (_, k) => {
    const t = k / 160;
    return [t, ceinture(theta, s, t)[0]] as [number, number];
  });
  const end = points[160]![1];
  return (
    <Cadre titre="Le quaternion lu le long de la ceinture (partie réelle)" className="mt-3">
      <Plot xDomain={[0, 1]} yDomain={[-1.25, 1.25]} width={760} height={190} padding={30} grid={false} ariaLabel={`Partie réelle du quaternion, du mur au cube : elle part de 1 et finit en ${f2(end)}.`}>
        <Segment a={[0, 1]} b={[1, 1]} color="var(--line-strong)" dash="4 5" />
        <Segment a={[0, -1]} b={[1, -1]} color="var(--line-strong)" dash="4 5" />
        <Label x={0} y={1} text="1" dx={-16} dy={4} color="var(--text-2)" />
        <Label x={0} y={-1} text="−1" dx={-24} dy={4} color="var(--text-2)" />
        <Label x={0} y={-1.25} text="mur" dy={14} color="var(--text-3)" />
        <Label x={1} y={-1.25} text="cube" anchor="end" dy={14} color="var(--text-3)" />
        <Curve points={points} color={OBJET} width={2.6} />
        <Dot x={0} y={1} r={5} color={OBJET} />
        <Dot x={1} y={end} r={6.5} color={end < 0 ? RESULTAT : AIDE} />
      </Plot>
    </Cadre>
  );
}

export default function Ceinture() {
  const [theta, setTheta] = useState(0);
  const [s, setS] = useState(0);
  const put = (t: number, k: number) => () => {
    setTheta(t);
    setS(k);
  };
  const twist = theta - 720 * (s >= 0.995 ? 1 : 0);
  const rad = (theta * Math.PI) / 180;
  const tourner = (min: number, max: number) => <Reglage label="Tourner le cube" value={theta} min={min} max={max} step={5} onChange={setTheta} format={deg} />;
  const passer = <Reglage label="Passer la ceinture autour du cube" value={s} min={0} max={1} step={0.01} onChange={setS} format={(v) => `${Math.round(100 * v)} %`} duree={4200} />;

  return (
    <GuidedScene
      id="ceinture"
      figure={(m) => (
        <>
          <Toile3D
            label={`Une ceinture relie un mur à un cube tourné de ${Math.round(theta)} degrés`}
            camera={[2.2, -5.7, 2.7]}
            hauteur={m.kind === 'formule' || m.kind === 'libre' ? 'min(46vh, 430px)' : 'var(--h-scene)'}
          >
            <group position={[1.25, 0, 0]}>
              <mesh position={[-R1 - 0.07, 0, 0]}>
                <boxGeometry args={[0.14, 1.9, 1.9]} />
                <meshStandardMaterial color="#8f9bb0" roughness={0.9} />
              </mesh>
              <Face theta={rad} s={s} side={1} />
              <Face theta={rad} s={s} side={-1} />
              <Cube theta={rad} />
            </group>
          </Toile3D>
          {(m.kind === 'formule' || m.kind === 'libre') && <Releve theta={rad} s={s} />}
        </>
      )}
      readings={[
        { label: 'Cube', value: theta % 360 === 0 ? (theta === 0 ? 'au départ' : `revenu au départ après ${theta / 360} tour${theta > 360 ? 's' : ''}`) : `tourné de ${deg(theta)}`, status: 'exact' },
        ...(s === 0 || s >= 0.995 ? [{ label: 'Torsion de la ceinture', value: twist === 0 ? 'aucune' : `${f2(twist / 360, 2)} tour${Math.abs(twist) > 360 ? 's' : ''}`, status: 'exact' as const }] : []),
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, tout est revenu', 'Le cube oui, la ceinture non', 'Ni le cube, ni la ceinture'],
          ok: 1,
          why: 'Après un tour, le cube est revenu mais la ceinture garde une torsion que rien n’enlève. Après deux tours, elle se défait entièrement.',
        },
        {
          kind: 'geste',
          ask: 'Fais faire un tour complet au cube.',
          enter: put(0, 0),
          controls: tourner(0, 360),
          done: theta >= 355,
          seen: 'Le cube est exactement comme au départ : mêmes faces, même place. La ceinture, elle, est torsadée d’un tour.',
        },
        {
          kind: 'geste',
          ask: 'Sans tourner le cube, passe la ceinture autour de lui. La torsion s’en va-t-elle ?',
          enter: put(360, 0),
          controls: passer,
          done: s >= 0.97,
          seen: 'Non. La torsion a seulement changé de sens : un tour à droite est devenu un tour à gauche.',
        },
        {
          kind: 'geste',
          ask: 'Fais un deuxième tour, dans le même sens.',
          enter: put(360, 0),
          controls: tourner(360, 720),
          done: theta >= 715,
          seen: 'Deux tours de torsion : à première vue, c’est pire.',
        },
        {
          kind: 'geste',
          ask: 'Refais passer la ceinture autour du cube.',
          enter: put(720, 0),
          controls: passer,
          done: s >= 0.97,
          seen: 'Plus aucune torsion. Pendant tout le geste, ni le cube ni le mur n’ont bougé : seule la ceinture s’est déplacée.',
        },
        {
          kind: 'formule',
          enter: put(720, 0),
          intro: 'Lue du mur au cube, la ceinture est un chemin de rotations. Avec un quaternion, une rotation d’angle $\\theta$ autour de $u$ s’écrit avec le demi-angle :',
          formula: `${col(OBJET, 'q(\\theta)')}=\\cos\\tfrac{\\theta}{2}+\\sin\\tfrac{\\theta}{2}\\,u`,
          legend: [
            { color: OBJET, text: 'La ceinture : elle part de $1$, au mur.' },
            { color: RESULTAT, text: 'Un tour, $\\theta=2\\pi$ : elle finit en $-1$. Les deux bouts sont tenus, elle ne pourra jamais redevenir plate.' },
            { color: AIDE, text: 'Deux tours, $\\theta=4\\pi$ : elle finit en $1$. Rien n’empêche de la remettre à plat.' },
          ],
        },
        {
          kind: 'preuve',
          enter: put(720, 1),
          body: 'Les quaternions $q$ et $-q$ donnent la même rotation : $SU(2)$ recouvre $SO(3)$ deux fois. C’est ce signe perdu que les spineurs gardent en mémoire.',
          limits: 'Pour deux tours, la figure montre une déformation : elle existe. Pour un seul tour, ne pas en trouver n’est pas une preuve. Il faut le relèvement des chemins : le bout du chemin relevé ne peut pas sauter de $-1$ à $1$ quand on déforme continûment.',
        },
      ]}
      libre={
        <>
          {tourner(0, 720)}
          {passer}
          <p className="text-[13px] text-text-2">Passer la ceinture autour enlève toujours deux tours, quel que soit l’angle du cube.</p>
        </>
      }
    />
  );
}
