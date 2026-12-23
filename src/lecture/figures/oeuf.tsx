/**
 * La borne explicite en dimension 3 : pour une sphère de courbure positive placée dans ℝ³,
 * C(Σ) = ∫ H₀. Ici Σ est un ellipsoïde de demi-axes 1, 1, c ; l'intégrale est calculée.
 */
import { useMemo, useState } from 'react';
import { f2 } from '@/atlas-interactif/kit2d';
import { ParamSurface, Polyline3, rgb, type V3 } from '@/atlas-interactif/kit3d';
import { aireEllipsoide, courbureMoyenneEllipsoide, courbureTotaleEllipsoide } from '../calculs';
import { HAUTEUR, n2, Nombres, OBJET, Reglage, RESULTAT, Toile3D, Verdict } from '../kit';

const TOUR = Array.from({ length: 97 }, (_, j) => (2 * Math.PI * j) / 96);
const PALE = rgb('#d9dee6');
const FORT = rgb('#d8743a');
/** Une seule teinte, du pâle au vif, sur une échelle logarithmique de 0,7 à 6. */
const teinte = (H: number): [number, number, number] => {
  const k = Math.min(1, Math.max(0, Math.log(H / 0.7) / Math.log(6 / 0.7)));
  return [0, 1, 2].map((i) => PALE[i]! + k * (FORT[i]! - PALE[i]!)) as [number, number, number];
};

export default function Oeuf() {
  const [c, setC] = useState(1.7);
  const f = (t: number, a: number): V3 => [Math.sin(t) * Math.cos(a), Math.sin(t) * Math.sin(a), c * Math.cos(t)];
  const total = useMemo(() => courbureTotaleEllipsoide(c), [c]);
  const pole = courbureMoyenneEllipsoide(c, 0);
  const equateur = courbureMoyenneEllipsoide(c, Math.PI / 2);
  return (
    <div className="space-y-3">
      <Toile3D label={`Ellipsoïde de demi-axes 1, 1 et ${f2(c)}, coloré par sa courbure moyenne.`} hauteur={HAUTEUR} camera={[4.2, -4.4, 2]} etroit={1.05}>
        <ParamSurface f={f} u={[0, Math.PI, 60]} v={[0, 2 * Math.PI, 80]} color={RESULTAT} opacity={1} colorAt={(t) => teinte(courbureMoyenneEllipsoide(c, t))} deps={[c]} />
        {[0.4, 0.8, 1.2, 1.571, 1.94, 2.34, 2.74].map((t) => <Polyline3 key={t} points={TOUR.map((a) => f(t, a).map((x) => 1.003 * x))} color="#3d4650" width={0.8} />)}
      </Toile3D>
      <p className="flex items-center gap-2 text-[13px] text-text-2">
        Courbure moyenne faible
        <span aria-hidden className="h-2 w-28 rounded-full" style={{ background: 'linear-gradient(90deg, #d9dee6, #d8743a)' }} />
        forte
      </p>
      <Reglage label="Hauteur $c$ de la surface" value={c} min={0.45} max={2.4} step={0.05} onChange={setC} format={(v) => f2(v)} />
      <Nombres
        items={[
          { nom: '$H_0$ au pôle', valeur: `$${n2(pole)}$` },
          { nom: '$H_0$ à l’équateur', valeur: `$${n2(equateur)}$` },
          { nom: 'Aire de $\\Sigma$', valeur: `$${n2(aireEllipsoide(c) / Math.PI)}\\,\\pi$`, color: OBJET },
          { nom: '$\\int_\\Sigma H_0$', valeur: `$${n2(total / Math.PI)}\\,\\pi$`, color: RESULTAT },
        ]}
      />
      <Verdict genre="neutre">{`Tout remplissage de ce bord vérifie $\\int_\\Sigma|\\mathcal H|\\le${n2(total / Math.PI)}\\,\\pi$. La surface pleine de $\\mathbb R^3$, avec $K=0$, atteint cette valeur.`}</Verdict>
    </div>
  );
}
