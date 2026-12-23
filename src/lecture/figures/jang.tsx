/**
 * Le graphe de Jang au-dessus d'une boule plate, en symétrie sphérique (une dimension supprimée au
 * dessin). u est obtenue en résolvant l'équation : bornée pour K = −c g, infinie à l'horizon pour
 * les données de Painlevé–Gullstrand.
 */
import { useMemo, useState } from 'react';
import { Choice, f2 } from '@/atlas-interactif/kit2d';
import { ParamSurface, Polyline3, type V3 } from '@/atlas-interactif/kit3d';
import { betaDeLaPente, jangAvecHorizon, jangSansHorizon, type ProfilJang } from '../calculs';
import { AIDE, BORD, GRIS, HAUTEUR, n2, Nombres, OBJET, Reglage, RESULTAT, Toile3D, Verdict } from '../kit';

/** Hauteur à laquelle le dessin est coupé. */
const TOIT = 2.5;
/** Points de vue : de près quand le graphe est bas, de loin quand il monte sans fin. */
const PRES: V3 = [1.6, -2.75, 1.65];
const LOIN: V3 = [2.5, -4.3, 1.9];
const TOUR = Array.from({ length: 97 }, (_, j) => (2 * Math.PI * j) / 96);

/** Profil (r, z) à pas presque constant le long de la courbe, coupé au toit. */
function profil(p: ProfilJang, pas = 0.035): [number, number][] {
  const out: [number, number][] = [[p.r[0]!, p.u[0]!]];
  for (let i = 1; i < p.r.length; i++) {
    const [r0, z0] = [p.r[i - 1]!, p.u[i - 1]!];
    const [r1, z1] = [p.r[i]!, p.u[i]!];
    if (z1 > TOIT) {
      const k = (TOIT - z0) / (z1 - z0);
      out.push([r0 + k * (r1 - r0), TOIT]);
      return out;
    }
    const [r, z] = out[out.length - 1]!;
    if (Math.hypot(r1 - r, z1 - z) >= pas || i === p.r.length - 1) out.push([r1, z1]);
  }
  return out;
}

export default function Jang() {
  const [avec, setAvec] = useState(false);
  const [c, setC] = useState(0.7);
  const [h, setH] = useState(0.4);
  const p = useMemo(() => (avec ? jangAvecHorizon(h) : jangSansHorizon(c)), [avec, h, c]);
  const q = useMemo(() => profil(p), [p]);
  const coupe = q[q.length - 1]![1] >= TOIT - 1e-9;
  /** Décalage qui centre le dessin. */
  const SOL = avec ? -1.05 : -0.28;
  const f = (i: number, a: number): V3 => {
    const [r, z] = q[Math.min(q.length - 1, Math.max(0, Math.round(i)))]!;
    return [r * Math.cos(a), r * Math.sin(a), SOL + z];
  };
  const cercle = (r: number, z: number): V3[] => TOUR.map((a) => [r * Math.cos(a), r * Math.sin(a), SOL + z]);
  // Quelques cercles à hauteurs régulières, pour lire le relief.
  const niveaux = [0.12, 0.25, 0.5, 0.8, 1.2, 1.6, 2, 2.4].filter((z) => z < q[q.length - 1]![1] - 0.02);
  const rayonA = (z: number) => {
    const i = Math.max(1, q.findIndex((x) => x[1] >= z));
    const [[r0, z0], [r1, z1]] = [q[i - 1]!, q[i]!];
    return r0 + ((z - z0) / Math.max(1e-9, z1 - z0)) * (r1 - r0);
  };
  const beta = betaDeLaPente(p.H, p.P, p.pente);
  const norme = Math.sqrt(p.H * p.H - p.P * p.P);
  const sommet = p.u[p.u.length - 1]!;
  return (
    <div className="space-y-3">
      <Toile3D
        label={avec ? `Graphe de Jang au-dessus de la région extérieure à un horizon de rayon ${f2(h)}.` : `Graphe de Jang borné, de hauteur ${f2(sommet)}.`}
        hauteur={HAUTEUR}
        camera={PRES}
        view={avec ? LOIN : PRES}
        etroit={1.15}
        labels={[
          { id: 'S', p: [1.08, -0.42, SOL + 0.05], text: 'Σ', color: BORD },
          ...(avec ? [{ id: 'H', p: [-h - 0.05, -0.1, SOL - 0.16] as V3, text: 'horizon', color: AIDE }] : []),
          ...(coupe ? [{ id: 'inf', p: [0, 0, SOL + TOIT + 0.3] as V3, text: 'sans fin', color: GRIS }] : []),
        ]}
      >
        <ParamSurface f={(r, a) => [r * Math.cos(a), r * Math.sin(a), SOL]} u={[avec ? h : 0, 1, 12]} v={[0, 2 * Math.PI, 72]} color={GRIS} opacity={0.22} deps={[avec, h, SOL]} />
        <ParamSurface f={f} u={[0, q.length - 1, q.length - 1]} v={[0, 2 * Math.PI, 80]} color={OBJET} opacity={0.74} deps={[q, SOL]} />
        {niveaux.map((z) => <Polyline3 key={z} points={cercle(rayonA(z), z)} color={OBJET} width={1} />)}
        {Array.from({ length: 10 }, (_, j) => <Polyline3 key={`m${j}`} points={q.map((_, i) => f(i, (Math.PI * j) / 5))} color={OBJET} width={0.8} />)}
        <Polyline3 points={cercle(1, 0)} color={BORD} width={3.8} />
        {avec && (
          <>
            <Polyline3 points={cercle(h, 0)} color={AIDE} width={3.4} />
            {Array.from({ length: 8 }, (_, j) => <Polyline3 key={`c${j}`} points={[[h * Math.cos((Math.PI * j) / 4), h * Math.sin((Math.PI * j) / 4), SOL], [h * Math.cos((Math.PI * j) / 4), h * Math.sin((Math.PI * j) / 4), SOL + TOIT]]} color={AIDE} width={0.9} />)}
          </>
        )}
      </Toile3D>
      <div className="grid items-end gap-x-6 gap-y-3 sm:grid-cols-2">
        <Choice
          name="Données initiales"
          options={[
            { id: 'sans', label: 'Sans horizon' },
            { id: 'avec', label: 'Avec horizon' },
          ]}
          value={avec ? 'avec' : 'sans'}
          onChange={(v) => setAvec(v === 'avec')}
        />
        {avec ? (
          <Reglage label="Rayon de l’horizon" value={h} min={0.15} max={0.75} step={0.05} onChange={setH} format={(v) => f2(v)} />
        ) : (
          <Reglage label="Taille $c$ de $K=-c\,g$" value={c} min={0} max={0.95} step={0.05} onChange={setC} format={(v) => f2(v)} />
        )}
      </div>
      <Nombres
        items={[
          { nom: 'Plus grande valeur de $u$', valeur: avec ? '$+\\infty$' : `$${n2(sommet)}$`, color: OBJET },
          { nom: 'Pente au bord $s=N(u)$', valeur: `$${n2(p.pente)}$` },
          { nom: '$\\beta$ sur le graphe', valeur: `$${n2(beta)}$`, color: RESULTAT },
          { nom: '$|\\mathcal H|$ de $\\Sigma$', valeur: `$${n2(norme)}$`, color: BORD },
        ]}
      />
      {avec ? (
        <Verdict genre="neutre">{'Le graphe monte sans fin le long d’un cylindre. Il est complet, mais pas compact : c’est pour lui que le théorème 4 est écrit.'}</Verdict>
      ) : c < 0.02 ? (
        <Verdict genre="ok">{'$K=0$ : la solution est $u=0$, et le graphe est $\\Omega$ elle-même.'}</Verdict>
      ) : (
        <Verdict genre="ok">{'$u$ est bornée : le graphe est compact, et $\\Sigma$ est son seul bord. Au bord, $\\beta\\ge|\\mathcal H|$ : c’est le passage suivant.'}</Verdict>
      )}
      <p className="text-[13px] text-text-2">
        {avec ? 'Données de Painlevé–Gullstrand : l’espace est plat, tout est dans K. Le dessin est coupé en haut, et on ne garde que l’extérieur de l’horizon.' : 'L’espace est la boule plate de rayon 1. Le graphe est dessiné avec une dimension en moins.'}
      </p>
    </div>
  );
}
