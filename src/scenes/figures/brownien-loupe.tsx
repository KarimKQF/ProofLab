/**
 * Zoomer sur une courbe. La fenêtre a pour durée 1/c autour de t₀. Une courbe lisse, agrandie
 * c fois dans les deux directions, tend vers sa tangente. Une trajectoire brownienne agrandie de
 * même se redresse ; agrandie c fois en temps et √c fois en espace, elle garde la même loi.
 */
import { useMemo, useState } from 'react';
import { Choice, Curve, Dot, f2, Fenetre, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { brownien } from '@/panneau/alea';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, lignes, OBJET, Reglage, RESULTAT } from '../kit';

type Courbe = 'lisse' | 'brownien';
type Echelle = 'egale' | 'racine';
const COURBES: { id: Courbe; label: string }[] = [{ id: 'lisse', label: 'Courbe lisse' }, { id: 'brownien', label: 'Mouvement brownien' }];
const ECHELLES: { id: Echelle; label: string }[] = [{ id: 'egale', label: 'Espace $\\times c$' }, { id: 'racine', label: 'Espace $\\times\\sqrt c$' }];
const NIV = 18;
const N = 2 ** NIV;
const T0 = 0.5;
const lisse = (t: number) => 0.62 * Math.sin(5.2 * t) + 0.16 * Math.sin(13 * t);
/** Grossissement, de 1 à 1000. */
const facteur = (z: number) => 1000 ** z;
let garde: number[] | null = null;
/** Une trajectoire, calculée une seule fois ; celle-ci reste dans la fenêtre à tous les grossissements. */
const trajectoire = (): number[] => (garde ??= brownien(210, NIV));
/** Demi-hauteur de la fenêtre, une fois agrandie. */
const H = 1.15;

/** Points de la courbe dans la fenêtre de durée 1/c : au plus 512, à un pas puissance de deux. */
function fenetre(courbe: Courbe, c: number): P2[] {
  const demi = N / (2 * c);
  const pas = Math.max(1, 2 ** Math.floor(Math.log2((2 * demi) / 256)));
  const i0 = Math.max(0, Math.ceil((T0 * N - demi) / pas) * pas);
  const i1 = Math.min(N, Math.floor((T0 * N + demi) / pas) * pas);
  const b = courbe === 'brownien' ? trajectoire() : null;
  const out: P2[] = [];
  for (let i = i0; i <= i1; i += pas) out.push([i / N, b ? b[i]! : lisse(i / N)]);
  return out;
}

export default function BrownienLoupe() {
  const [courbe, setCourbe] = useState<Courbe>('lisse');
  const [echelle, setEchelle] = useState<Echelle>('egale');
  const [zoom, setZoom] = useState(0);
  const put = (a: Courbe, e: Echelle, z: number) => () => {
    setCourbe(a);
    setEchelle(e);
    setZoom(z);
  };
  const c = facteur(zoom);
  const k = echelle === 'egale' ? c : Math.sqrt(c);
  const pts = useMemo(() => fenetre(courbe, c), [courbe, c]);
  const tout = useMemo(() => fenetre(courbe, 1), [courbe]);
  const v0 = courbe === 'brownien' ? trajectoire()[T0 * N]! : lisse(T0);
  const vus = pts.map(([t, x]): P2 => [(t - T0) * c, (x - v0) * k]);
  const carres = pts.slice(1).reduce((s, [, x], i) => s + (x - pts[i]![1]) ** 2, 0) / (pts.at(-1)![0] - pts[0]![0]);
  const pente = Math.max(...pts.slice(1).map(([t, x], i) => Math.abs((x - pts[i]![1]) / (t - pts[i]![0]))));
  const couleur = courbe === 'brownien' ? RESULTAT : OBJET;
  const [lt, lx] = [1 / (2 * c), H / k];
  const cadre: P2[] = [[T0 - lt, v0 - lx], [T0 + lt, v0 - lx], [T0 + lt, v0 + lx], [T0 - lt, v0 + lx], [T0 - lt, v0 - lx]];
  const DOM: [number, number, number, number] = [0, 1, -1.55, 1.55];

  const zoomer = <Reglage label="Grossissement $c$" value={zoom} min={0} max={1} onChange={setZoom} format={(v) => `× ${facteur(v) < 10 ? f2(facteur(v), 1) : Math.round(facteur(v))}`} duree={5200} />;
  const choisir = <Choice name="Courbe" value={courbe} onChange={(x) => put(x, echelle, 0)()} options={COURBES} />;
  const etirer = <Choice name="Échelle verticale" value={echelle} onChange={setEchelle} options={ECHELLES} />;

  return (
    <GuidedScene
      id="brownien-loupe"
      figure={
        <div className="grid grid-cols-2 gap-2 md:gap-3">
          <Cadre titre="Toute la courbe">
            <Plot xDomain={[0, 1]} yDomain={[-1.55, 1.55]} width={470} height={420} padding={8} grid={false} ariaLabel={`Fenêtre de durée ${f2(1 / c, 4)} autour de l’instant un demi`}>
              <Segment a={[0, 0]} b={[1, 0]} color="var(--line)" />
              <Fenetre domain={DOM}>
                <Curve points={tout} color={couleur} width={1.5} />
                <Curve points={cadre} color={BORD} width={2} />
              </Fenetre>
              <Dot x={T0} y={v0} r={4.5} color={BORD} />
              <Label x={0} y={-1.55} dx={4} dy={-6} text="temps, de 0 à 1" size={13} color="var(--text-2)" />
            </Plot>
          </Cadre>
          <Cadre titre="Dans la fenêtre">
            <Plot xDomain={[-0.5, 0.5]} yDomain={[-H, H]} width={470} height={420} padding={8} grid={false} ariaLabel={`Courbe agrandie ${Math.round(c)} fois`}>
              <Segment a={[-0.5, 0]} b={[0.5, 0]} color="var(--line)" />
              <Segment a={[0, -H]} b={[0, H]} color="var(--line)" />
              <Fenetre domain={[-0.5, 0.5, -H, H]}>
                <Curve points={vus} color={couleur} width={2} />
              </Fenetre>
              <Dot x={0} y={0} r={5} color={BORD} />
            </Plot>
          </Cadre>
        </div>
      }
      readings={[
        { label: 'Plus forte pente vue', value: pente > 1000 ? `environ ${Math.round(pente / 100) * 100}` : f2(pente, 1), status: 'numerique' },
        { label: 'Somme des carrés, par unité de temps', value: f2(carres, carres < 0.05 ? 4 : 2), status: 'numerique' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Un petit segment bien droit', 'Une autre trajectoire, tout aussi agitée', 'Une courbe lisse, une fois les détails dépassés'],
          ok: 1,
          why: 'Une trajectoire aussi agitée que la première, à toutes les échelles. C’est pourquoi elle n’a de tangente nulle part, et pourquoi le calcul usuel ne s’y applique pas.',
        },
        {
          kind: 'geste',
          ask: 'Commence par une courbe lisse : zoome.',
          enter: put('lisse', 'egale', 0),
          controls: zoomer,
          done: courbe === 'lisse' && zoom >= 0.7,
          seen: 'Il ne reste qu’un segment : la tangente. Toute la courbe tient dans sa dérivée, de près.',
        },
        {
          kind: 'geste',
          ask: 'Fais pareil avec le mouvement brownien.',
          enter: put('brownien', 'egale', 0),
          controls: zoomer,
          done: courbe === 'brownien' && echelle === 'egale' && zoom >= 0.7,
          seen: 'Au lieu de s’aplatir, la courbe se redresse et sort du cadre. Les pentes grandissent sans limite : pas de tangente.',
        },
        {
          kind: 'geste',
          ask: 'Agrandis l’espace moins que le temps : seulement $\\sqrt c$ fois. Puis zoome.',
          enter: put('brownien', 'egale', 0.15),
          controls: (
            <>
              {etirer}
              {zoomer}
            </>
          ),
          done: courbe === 'brownien' && echelle === 'racine' && zoom >= 0.7,
          seen: 'À toutes les échelles, la même allure. Et la somme des carrés par unité de temps reste proche de $1$.',
        },
        {
          kind: 'formule',
          enter: put('brownien', 'racine', 0.5),
          intro: 'Diviser le temps par $c$ revient à diviser l’espace par $\\sqrt c$ :',
          formula: lignes(`${col(BORD, '\\sqrt c')}\\;${col(RESULTAT, 'B_{t/c}')}\\ \\overset{\\text{loi}}{=}\\ ${col(RESULTAT, 'B_t')}`, `\\mathbb E\\bigl[(\\Delta B)^2\\bigr]=${col(AIDE, '\\Delta t')}`),
          legend: [
            { color: RESULTAT, text: 'Le mouvement brownien, avant et après agrandissement : même loi, mais pas la même trajectoire.' },
            { color: BORD, text: 'Le bon rapport entre les deux échelles.' },
            { color: AIDE, text: 'Un accroissement est de l’ordre de $\\sqrt{\\Delta t}$, bien plus grand que $\\Delta t$ : ses carrés ne sont pas négligeables. C’est le terme en plus de la formule d’Itô.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'La somme des carrés des accroissements tend vers la durée. Une courbe à dérivée continue aurait une somme nulle à la limite : le mouvement brownien ne peut donc pas en être une.',
          limits: 'La trajectoire affichée est calculée en $2^{18}$ points : zoomer davantage montrerait des segments. C’est la limite du calcul, pas celle du mouvement brownien. Et l’égalité des lois ne se lit pas sur une seule trajectoire.',
        },
      ]}
      libre={
        <>
          {choisir}
          {etirer}
          {zoomer}
        </>
      }
    />
  );
}
