/**
 * Transport parallèle autour d'un triangle de la sphère. Le long d'une géodésique, un vecteur
 * transporté garde son angle avec la tangente : la figure est exacte. L'angle de retour est
 * l'ouverture φ du triangle, qui est aussi son aire sur la sphère de rayon 1.
 */
import { useState } from 'react';
import { Arrow3, Globe, ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { f2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, col, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';
import { transportTriangle, type V3 } from '../math';

const R = 1.3;
const L = 0.56;
const grand = (v: V3, k: number): V3 => [k * v[0], k * v[1], k * v[2]];
const plus = (a: V3, b: V3, k: number): V3 => [a[0] + k * b[0], a[1] + k * b[1], a[2] + k * b[2]];
const deg = (v: number) => `${Math.round(v)}°`;

export default function Transport() {
  const [t, setT] = useState(0);
  const [phi, setPhi] = useState(90);
  const [beta, setBeta] = useState(0);
  const put = (a: number, b: number, c: number) => () => {
    setT(a);
    setPhi(b);
    setBeta(c);
  };
  const ph = (phi * Math.PI) / 180;
  const be = (beta * Math.PI) / 180;
  const at = (s: number) => {
    const { p, v } = transportTriangle(ph, be, s);
    return { p: grand(p, R * 1.012), v };
  };
  const depart = at(0);
  const ici = at(t);
  const fini = t >= 2.985;
  const chemin = Array.from({ length: 181 }, (_, k) => at((3 * k) / 180).p);
  const fait = chemin.slice(0, Math.max(2, Math.round((t / 3) * 180) + 1));
  const traces = Array.from({ length: 13 }, (_, k) => (3 * k) / 13).filter((s) => s > 0.02 && s < t - 0.06);
  const arc = Array.from({ length: 33 }, (_, k) => {
    const a = be + (ph * k) / 32;
    return [0.32 * Math.cos(a), 0.32 * Math.sin(a), R * 1.012] as V3;
  });

  const avancer = <Reglage label="Avancer le long du triangle" value={t} min={0} max={3} step={0.01} onChange={setT} format={(v) => `${Math.round((100 * v) / 3)} %`} duree={5200} />;
  const ouvrir = <Reglage label="Ouverture au pôle" value={phi} min={10} max={150} step={1} onChange={setPhi} format={deg} jouer={false} />;
  const tourner = <Reglage label="Direction de départ" value={beta} min={0} max={350} step={5} onChange={setBeta} format={deg} duree={4200} />;

  return (
    <GuidedScene
      id="transport"
      figure={
        <Toile3D
          label={`Sphère : un vecteur transporté autour d’un triangle d’ouverture ${Math.round(phi)} degrés`}
          camera={[3.05, 2.35, 2.75]}
          labels={[
            { id: 'A', p: [R * 1.16, 0, -0.06], text: 'A', color: 'var(--text)' },
            { id: 'B', p: [R * 1.16 * Math.cos(ph), R * 1.16 * Math.sin(ph), -0.06], text: 'B', color: 'var(--text)' },
          ]}
        >
          <Globe r={R} color={OBJET} opacity={0.3} />
          <ParamSurface f={(a, b) => [R * 1.006 * Math.sin(a) * Math.cos(b), R * 1.006 * Math.sin(a) * Math.sin(b), R * 1.006 * Math.cos(a)]} u={[0, Math.PI / 2, 40]} v={[0, ph, 40]} color={AIDE} opacity={0.42} deps={[ph]} />
          <Polyline3 points={[...chemin, chemin[0]!]} color={BORD} width={0.8} />
          <Polyline3 points={fait} color={BORD} width={1.7} />
          {traces.map((s) => {
            const a = at(s);
            return <Arrow3 key={s} a={a.p} b={plus(a.p, a.v, L * 0.8)} color="#e9b897" width={0.55} />;
          })}
          <Arrow3 a={depart.p} b={plus(depart.p, depart.v, L)} color={OBJET} width={1.25} />
          <Arrow3 a={ici.p} b={plus(ici.p, ici.v, L)} color={RESULTAT} width={1.6} />
          <Point3 p={ici.p} color={RESULTAT} size={0.06} />
          {fini && <Polyline3 points={arc} color={RESULTAT} width={1.5} />}
        </Toile3D>
      }
      readings={[
        { label: 'Angle entre départ et retour', value: fini ? deg(phi) : 'à découvrir', status: 'exact' },
        ...(fini ? [{ label: 'Aire du triangle', value: `$${f2(ph, 3)}$ (soit ${deg(phi)} en radians)`, status: 'exact' as const }] : []),
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, à l’identique', 'Non, il revient tourné', 'Cela dépend du vecteur choisi'],
          ok: 1,
          why: 'Il revient tourné, et du même angle pour tous les vecteurs. Cet angle est l’aire du triangle : il ne dépend que du chemin.',
        },
        {
          kind: 'geste',
          ask: 'Fais avancer le vecteur le long du triangle, jusqu’au retour au pôle.',
          enter: put(0, 90, 0),
          controls: avancer,
          done: fini,
          seen: 'À aucun moment il n’a tourné par rapport au chemin. Il revient pourtant à 90° de son point de départ.',
        },
        {
          kind: 'geste',
          ask: 'Change la direction de départ. L’angle au retour change-t-il ?',
          enter: put(3, 90, 0),
          controls: tourner,
          done: beta >= 40 && beta <= 320,
          seen: 'Non : toujours 90°. Ce n’est pas le vecteur qui décide, c’est le chemin.',
        },
        {
          kind: 'geste',
          ask: 'Rétrécis le triangle en fermant l’ouverture au pôle.',
          enter: put(3, 90, 0),
          controls: ouvrir,
          done: phi <= 35,
          seen: 'Plus le triangle est petit, moins le vecteur a tourné. L’angle reste égal à l’aire du triangle.',
        },
        {
          kind: 'formule',
          enter: put(3, 60, 0),
          intro: 'L’angle gagné est la courbure contenue dans le triangle :',
          formula: `${col(RESULTAT, '\\alpha')}=\\int_{${col(AIDE, 'T')}}${col(OBJET, 'K')}\\,dA`,
          legend: [
            { color: RESULTAT, text: 'L’angle entre le vecteur de départ et le vecteur de retour.' },
            { color: AIDE, text: 'Le triangle dont on fait le tour.' },
            { color: OBJET, text: 'La courbure de la surface. Ici $K=1$, donc $\\alpha$ est l’aire. Sur un plan, $K=0$ : le vecteur reviendrait identique.' },
          ],
        },
        {
          kind: 'preuve',
          body: '« Sans le faire tourner » a un sens précis : la dérivée covariante du vecteur est nulle le long du chemin. Le théorème de Levi-Civita dit qu’une seule façon de dériver respecte les longueurs et n’a pas de torsion.',
          limits: 'La figure montre un triangle à deux angles droits, sur une sphère. L’égalité pour une surface quelconque est une forme du théorème de Gauss–Bonnet, que le jeu utilise sans le démontrer.',
        },
      ]}
      libre={
        <>
          {avancer}
          {ouvrir}
          {tourner}
        </>
      }
    />
  );
}
