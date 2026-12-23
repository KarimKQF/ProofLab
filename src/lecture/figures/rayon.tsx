/**
 * Le rayon hypersphérique d'un ellipsoïde allongé (demi-axes 1, 1, c ≥ 1) vaut 1 : écraser la
 * hauteur envoie la surface sur la sphère de rayon 1 sans rien allonger, et une sphère plus
 * grande est impossible, car la surface est balayée par des cercles de longueur au plus 2π.
 * La première valeur propre de Dirac est calculée numériquement.
 */
import { useMemo, useState } from 'react';
import { f2 } from '@/atlas-interactif/kit2d';
import { ParamSurface, Point3, Polyline3, Segment3, type V3 } from '@/atlas-interactif/kit3d';
import { aireEllipsoide, premiereValeurPropre } from '../calculs';
import { AIDE, HAUTEUR, Jauge, n2, Nombres, OBJET, Reglage, RESULTAT, Toile3D, Verdict } from '../kit';

const TOUR = Array.from({ length: 97 }, (_, j) => (2 * Math.PI * j) / 96);
const LATITUDES = [0.35, 0.75, 1.15, 1.57, 1.99, 2.39, 2.79];

export default function Rayon() {
  const [c, setC] = useState(1.8);
  const lambda = useMemo(() => premiereValeurPropre(c), [c]);
  const oeuf = (t: number, a: number): V3 => [Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), c * Math.cos(t)];
  const boule = (t: number, a: number): V3 => [Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), Math.cos(t)];
  return (
    <div className="space-y-3">
      <Toile3D
        label={`Ellipsoïde de demi-axes 1, 1 et ${f2(c)}, et la sphère de rayon 1 à l’intérieur.`}
        hauteur={HAUTEUR}
        camera={[4.9, -5.1, 1.8]}
        etroit={1.05}
        labels={[{ id: 'S', p: [-0.72, -0.69, 0.35 + 0.55 * c], text: 'Σ', color: OBJET }, { id: 'B', p: [1.05, 1, -0.1], text: 'S²(1)', color: RESULTAT }]}
      >
        <ParamSurface f={boule} u={[0, Math.PI, 40]} v={[0, 2 * Math.PI, 64]} color={RESULTAT} opacity={0.94} />
        <ParamSurface f={oeuf} u={[0, Math.PI, 44]} v={[0, 2 * Math.PI, 64]} color={OBJET} opacity={0.24} deps={[c]} />
        {LATITUDES.map((t) => <Polyline3 key={t} points={TOUR.map((a) => oeuf(t, a))} color={OBJET} width={1.1} />)}
        {[-0.9, 0.67, 2.24, 3.81].map((a) => (
          <group key={a}>
            <Polyline3 points={Array.from({ length: 41 }, (_, i) => oeuf((Math.PI * i) / 40, a))} color={OBJET} width={1.1} />
            {c > 1.02 &&
              LATITUDES.filter((t) => Math.abs(t - 1.57) > 0.1).map((t) => (
                <group key={t}>
                  <Segment3 a={oeuf(t, a)} b={boule(t, a)} color={AIDE} width={1.6} />
                  <Point3 p={oeuf(t, a)} color={OBJET} size={0.032} />
                </group>
              ))}
          </group>
        ))}
      </Toile3D>
      <Reglage label="Étirement vertical $c$" value={c} min={1} max={2.5} step={0.05} onChange={setC} format={(v) => f2(v)} />
      <Jauge max={1.5} valeur={lambda} borne={1} nom="λ" nomBorne="1/Rad" />
      <Nombres
        items={[
          { nom: '$\\operatorname{Rad}(\\Sigma)$', valeur: '$1$', color: RESULTAT },
          { nom: 'Valeur propre $\\lambda(\\Sigma)$', valeur: `$${n2(lambda, 3)}$`, color: OBJET },
          { nom: 'Aire de $\\Sigma$', valeur: `$${n2(aireEllipsoide(c) / Math.PI)}\\,\\pi$` },
        ]}
      />
      {c < 1.02 ? (
        <Verdict genre="ok">{'La sphère ronde : $\\lambda=\\frac1{\\operatorname{Rad}}$, la borne de Bär est atteinte.'}</Verdict>
      ) : (
        <Verdict genre="neutre">{'Les segments montrent l’application : elle écrase la hauteur, donc aucune longueur n’augmente. Étirer $\\Sigma$ fait baisser $\\lambda$, jamais dépasser $\\frac1{\\operatorname{Rad}}$.'}</Verdict>
      )}
    </div>
  );
}
