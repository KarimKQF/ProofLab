/**
 * Les deux modèles d'égalité, et ceux qui les relient : la calotte d'hyperboloïde de courbure −κ²
 * dont le bord est la sphère ronde de rayon 1, avec K = κ g. Pour κ = 0, la boule plate.
 */
import { useMemo, useState } from 'react';
import { f2 } from '@/atlas-interactif/kit2d';
import { AIDE, BORD, n2, Nombres, OBJET, Reglage, RESULTAT, Verdict } from '../kit';
import { Tranche } from '../Minkowski';

export default function Hyperboloide() {
  const [k, setK] = useState(1);
  const hauteur = useMemo(() => (r: number) => (k < 1e-9 ? 0 : (Math.sqrt(1 + k * k * r * r) - Math.sqrt(1 + k * k)) / k), [k]);
  const H = 2 * Math.sqrt(1 + k * k);
  const P = 2 * k;
  return (
    <div className="space-y-3">
      <Tranche repere={k > 0.12} hauteur={hauteur} angle={Math.asinh(k)} label={k < 0.01 ? 'Le disque plat, appuyé sur Σ.' : `Calotte d’hyperboloïde appuyée sur Σ, avec κ = ${f2(k)}.`} />
      <Reglage label="$\kappa$, avec $K=\kappa\,g$" value={k} min={0} max={1.6} step={0.05} onChange={setK} format={(v) => f2(v)} />
      <Nombres
        items={[
          { nom: 'Courbure scalaire $R$', valeur: `$${n2(-6 * k * k)}$`, color: OBJET },
          { nom: '$H$', valeur: `$${n2(H)}$`, color: RESULTAT },
          { nom: '$P$', valeur: `$${n2(P)}$`, color: AIDE },
          { nom: '$|\\mathcal H|$', valeur: '$2$', color: BORD },
          { nom: '$2\\lambda(\\Sigma)$', valeur: '$2$', color: BORD },
        ]}
      />
      {k < 0.01 ? (
        <Verdict genre="ok">{'La boule plate : $K=0$, $R=0$, et $|\\mathcal H|=H=2=2\\lambda$. Première égalité.'}</Verdict>
      ) : Math.abs(k - 1) < 0.01 ? (
        <Verdict genre="ok">{'La boule hyperbolique, avec $K=g$ : $R=-6$ et $|\\mathcal H|=2=2\\lambda$. C’est l’égalité que tu peux démontrer dans le jeu.'}</Verdict>
      ) : (
        <Verdict genre="ok">{'La courbure est négative, mais $K$ paie exactement la différence : $\\mu=0$ et $J=0$. L’égalité a toujours lieu, dans le même espace-temps.'}</Verdict>
      )}
    </div>
  );
}
