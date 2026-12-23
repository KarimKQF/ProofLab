/**
 * Recoller les bords d'une feuille : cylindre, tore, ruban de Möbius, bouteille de Klein. La
 * feuille du cylindre se courbe sans s'étirer ; les autres recollements demandent d'étirer. Les
 * bords collés se superposent exactement à la fin du mouvement.
 */
import { useMemo, useState } from 'react';
import { Arrow3, ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { Choice } from '@/atlas-interactif/kit2d';
import { Lignes3 } from '@/formes/relief';
import { normaleSuivie, quadrillage, type Carte, type V3 } from '@/formes/geometrie';
import { add3 } from '@/panneau/geometrie';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, col, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Forme = 'cylindre' | 'moebius' | 'tore' | 'klein';
const FORMES: { id: Forme; label: string }[] = [
  { id: 'cylindre', label: 'Cylindre' },
  { id: 'moebius', label: 'Möbius' },
  { id: 'tore', label: 'Tore' },
  { id: 'klein', label: 'Klein' },
];
const PI = Math.PI;
const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Arc de cercle parcouru à vitesse 1 : courbure κ, abscisse x. κ → 0 : la droite. */
const arc = (k: number, x: number): [number, number] => (Math.abs(k) < 1e-4 ? [x, (k * x * x) / 2] : [Math.sin(k * x) / k, (1 - Math.cos(k * x)) / k]);

/**
 * Feuille [−π, π] × [−1, 1] à l'étape p. Une forme à un collage se ferme quand p va de 0 à 1 ;
 * une forme à deux collages roule d'abord ses bords haut et bas (0 → 1), puis se referme (1 → 2).
 */
export function feuille(forme: Forme, p: number): Carte {
  const deux = forme === 'tore' || forme === 'klein';
  const fermer = deux ? clamp(p - 1) : clamp(p);
  const rouler = deux ? clamp(p) : 0;
  const demiTour = forme === 'moebius' || forme === 'klein';
  const l = deux ? 0.95 : 0.55;
  return (x, y) => {
    // Section : un segment, un cercle (tore) ou un huit (Klein), dans le plan (e₁, e₂).
    let s: [number, number] = [0, l * y];
    if (forme === 'tore') {
      const r = l / PI;
      const [a, b] = arc(rouler / r, l * y);
      s = [b - rouler * r, a];
    } else if (forme === 'klein') {
      const huit: [number, number] = [0.2 * Math.sin(2 * PI * y) * rouler, 0.42 * Math.sin(PI * y)];
      s = [huit[0], (1 - rouler) * l * y + rouler * huit[1]];
    }
    const [X, Y] = arc(fermer, x);
    const t = fermer * x;
    const vers: V3 = [Math.sin(t), -Math.cos(t), 0];
    const tau = demiTour ? (fermer * x) / 2 : 0;
    const [e1, e2] = [s[0] * Math.cos(tau) - s[1] * Math.sin(tau), s[0] * Math.sin(tau) + s[1] * Math.cos(tau)];
    return [X + e1 * vers[0], Y - fermer + e1 * vers[1], e2];
  };
}
const BORDS: Record<Forme, { faces: string; bords: string; chi: string }> = {
  cylindre: { faces: 'deux', bords: '2', chi: '0' },
  moebius: { faces: 'une seule', bords: '1', chi: '0' },
  tore: { faces: 'deux', bords: '0', chi: '0' },
  klein: { faces: 'une seule', bords: '0', chi: '0' },
};

/** Feuille ouverte : de face et de loin. Objet refermé : de près, et de plus haut pour Klein. */
const LOIN: [number, number, number] = [1.5, -6.3, 2.5];
const PRES: [number, number, number] = [2.35, -3.5, 2.5];
const DESSUS: [number, number, number] = [2.2, -3.6, 4.2];

export default function Recollements() {
  const [forme, setForme] = useState<Forme>('cylindre');
  const [pli, setPli] = useState(0);
  const [tour, setTour] = useState(0);
  const put = (f: Forme, p: number, t = 0) => () => {
    setForme(f);
    setPli(p);
    setTour(t);
  };
  const deux = forme === 'tore' || forme === 'klein';
  const fini = pli >= (deux ? 1.985 : 0.985);
  const f = useMemo(() => feuille(forme, pli), [forme, pli]);
  const bord = (g: (t: number) => V3) => Array.from({ length: 49 }, (_, i) => g(i / 48));
  const y0 = deux ? 0.32 : 0;
  const normales = useMemo(() => normaleSuivie(f, (t) => [-PI + 2 * PI * t, y0]), [f, y0]);
  const marche = (t: number): { p: V3; n: V3 } => ({ p: f(-PI + 2 * PI * t, y0), n: normales.n[Math.round(t * (normales.n.length - 1))]! });
  const ici = marche(tour);
  const depart = marche(0);
  const montreNormale = fini && (tour > 0 || !deux);
  const info = BORDS[forme];

  const plier = <Reglage label={deux ? 'Rouler, puis refermer' : 'Refermer la bande'} value={pli} min={0} max={deux ? 2 : 1} onChange={setPli} format={(v) => `${Math.round((100 * v) / (deux ? 2 : 1))} %`} duree={deux ? 5200 : 3200} />;
  const promener = <Reglage label="Promener la normale" value={tour} min={0} max={1} onChange={setTour} format={(v) => `${Math.round(100 * v)} % du tour`} duree={4200} />;
  const choisir = <Choice name="Recollement" value={forme} onChange={(x) => put(x, 0)()} options={FORMES} />;

  return (
    <GuidedScene
      id="recollements"
      figure={
        <Toile3D label={`Feuille repliée en ${FORMES.find((x) => x.id === forme)!.label}, à ${Math.round((100 * pli) / (deux ? 2 : 1))} pour cent`} camera={LOIN} view={(deux ? pli - 1 : pli) < 0.45 ? LOIN : forme === 'klein' ? DESSUS : PRES} etroit={1.5}>
          <ParamSurface f={f} u={[-PI, PI, 120]} v={[-1, 1, 48]} color={OBJET} opacity={0.74} deps={[forme, pli]} />
          <Lignes3 lignes={quadrillage(f, [-PI, PI], [-1, 1], 16, 6, 72)} color="#dfe9f7" opacity={0.4} />
          {[-PI, PI].map((x) => <Polyline3 key={x} points={bord((t) => f(x, -1 + 2 * t))} color={RESULTAT} width={2.1} />)}
          {[-1, 1].map((y) => <Polyline3 key={y} points={Array.from({ length: 121 }, (_, i) => f(-PI + (2 * PI * i) / 120, y))} color={BORD} width={1.5} />)}
          {montreNormale && (
            <>
              <Arrow3 a={depart.p} b={add3(depart.p, depart.n, 0.62)} color={AIDE} width={1.1} />
              <Arrow3 a={ici.p} b={add3(ici.p, ici.n, 0.62)} color="#e8c04a" width={1.4} />
              <Point3 p={ici.p} color="#e8c04a" size={0.055} />
            </>
          )}
        </Toile3D>
      }
      readings={[
        { label: 'Faces', value: fini ? info.faces : 'referme d’abord', status: 'exact' },
        { label: 'Bords', value: fini ? info.bords : '…', status: 'exact' },
        { label: 'Normale au retour', value: fini && tour >= 0.985 ? (normales.signe > 0 ? 'comme au départ' : 'de l’autre côté') : 'à découvrir', status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Deux, comme la feuille de départ', 'Une seule', 'Cela dépend du sens du demi-tour'],
          ok: 1,
          why: 'Une seule, quel que soit le sens. En suivant la normale, on passe de l’autre côté sans jamais traverser la feuille ni franchir le bord.',
        },
        {
          kind: 'geste',
          ask: 'Colle d’abord les bords orange sans rien tordre, puis fais faire un tour à la normale.',
          enter: put('cylindre', 0),
          controls: (
            <>
              {plier}
              {promener}
            </>
          ),
          done: forme === 'cylindre' && fini && tour >= 0.97,
          seen: 'Un cylindre. La normale revient comme elle est partie : l’intérieur et l’extérieur sont bien deux faces différentes.',
        },
        {
          kind: 'geste',
          ask: 'Même collage, après un demi-tour. Promène de nouveau la normale.',
          enter: put('moebius', 1),
          controls: promener,
          done: forme === 'moebius' && tour >= 0.97,
          seen: 'Elle revient de l’autre côté. Le ruban n’a qu’une face, et son bord violet est d’un seul tenant.',
        },
        {
          kind: 'geste',
          ask: 'Colle maintenant les quatre bords : roule la feuille en tube, puis referme le tube.',
          enter: put('tore', 0),
          controls: plier,
          done: forme === 'tore' && fini,
          seen: 'Un tore, sans aucun bord. Les quatre coins de la feuille sont devenus un seul point.',
        },
        {
          kind: 'formule',
          enter: put('tore', 2),
          intro: 'On compte les sommets, les arêtes et les faces après recollement de la feuille carrée :',
          formula: `\\chi=${col(AIDE, 'S')}-${col(RESULTAT, 'A')}+${col(OBJET, 'F')}=1-2+1=0`,
          legend: [
            { color: AIDE, text: 'Les quatre coins sont confondus : un sommet.' },
            { color: RESULTAT, text: 'Les bords sont collés deux à deux : deux arêtes.' },
            { color: OBJET, text: 'La feuille elle-même : une face. La bouteille de Klein donne aussi $0$ : c’est l’orientation qui la distingue du tore.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Sur un ruban de Möbius, on ne peut pas choisir une normale partout. L’intégrale d’une 2-forme n’y a donc pas de signe bien défini : c’est pourquoi le théorème de Stokes demande une variété orientée.',
          limits: 'Un recollement se décrit sans aucun dessin, comme un quotient de la feuille. La figure, elle, a besoin de place : dans $\\mathbb R^3$, la bouteille de Klein doit se traverser, alors que le quotient n’a aucun défaut.',
        },
      ]}
      libre={
        <>
          {choisir}
          {plier}
          {promener}
        </>
      }
    />
  );
}
