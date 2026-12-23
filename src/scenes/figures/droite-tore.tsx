/**
 * Une droite qui s'enroule sur le tore : t ↦ (e^{it}, e^{iαt}). Pente rationnelle p/q : elle se
 * referme après q tours. Pente irrationnelle : elle ne se referme jamais et les écarts entre
 * ses passages tendent vers 0 (ils sont calculés exactement sur la section).
 */
import { useMemo, useState } from 'react';
import { ParamSurface, Point3, Polyline3 } from '@/atlas-interactif/kit3d';
import { Choice, Dot, f2, Label, Plot, Segment } from '@/atlas-interactif/kit2d';
import type { V3 } from '@/formes/geometrie';
import { TAU, tore } from '@/formes/surfaces';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, lignes, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Pente = '3/2' | '5/3' | 'racine' | 'or';
const PENTES: { id: Pente; label: string }[] = [
  { id: '3/2', label: '$3/2$' },
  { id: '5/3', label: '$5/3$' },
  { id: 'racine', label: '$\\sqrt2$' },
  { id: 'or', label: '$(1+\\sqrt5)/2$' },
];
const VALEUR: Record<Pente, { a: number; q: number | null }> = {
  '3/2': { a: 1.5, q: 2 },
  '5/3': { a: 5 / 3, q: 3 },
  racine: { a: Math.SQRT2, q: null },
  or: { a: (1 + Math.sqrt(5)) / 2, q: null },
};
const T = tore(1, 0.46);
const MAX = 34;
/** Passages de la courbe sur le cercle u = 0 après n tours, triés, et le plus grand trou entre eux. */
export function passages(a: number, n: number): { x: number[]; trou: number } {
  const x = Array.from({ length: Math.floor(n + 1e-9) + 1 }, (_, k) => (((k * a) % 1) + 1) % 1);
  const tri = [...new Set(x.map((v) => Math.round(v * 1e9) / 1e9 % 1))].sort((p, q) => p - q);
  const trou = Math.max(...tri.map((v, i) => (i ? v - tri[i - 1]! : v + 1 - tri.at(-1)!)));
  return { x: tri, trou };
}

export default function DroiteTore() {
  const [pente, setPente] = useState<Pente>('3/2');
  const [n, setN] = useState(0.6);
  const put = (p: Pente, k: number) => () => {
    setPente(p);
    setN(k);
  };
  const { a, q } = VALEUR[pente];
  const fermee = q !== null && n >= q - 1e-6;
  const reel = q === null ? n : Math.min(n, q);
  const courbe = useMemo(() => {
    const pas = Math.max(24, Math.ceil(reel * 52));
    return Array.from({ length: pas + 1 }, (_, i): V3 => T((TAU * reel * i) / pas, (TAU * a * reel * i) / pas));
  }, [a, reel]);
  const { x, trou } = passages(a, reel);
  // Dans le carré : un segment par tour de u, replié dans la direction v.
  const segments = useMemo(() => {
    const out: [number, number, number, number][] = [];
    for (let k = 0; k < reel; k++) {
      let u = 0;
      const fin = Math.min(1, reel - k);
      let v = (((k * a) % 1) + 1) % 1;
      while (u < fin - 1e-9) {
        const du = Math.min(fin - u, (1 - v) / a);
        out.push([u, v, u + du, v + a * du]);
        u += du;
        v = v + a * du >= 1 - 1e-9 ? 0 : v + a * du;
      }
    }
    return out;
  }, [a, reel]);
  const allonger = <Reglage label="Nombre de tours" value={n} min={0.1} max={MAX} step={0.1} onChange={setN} format={(v) => f2(v, 1)} duree={7000} />;
  const choisir = <Choice name="Pente" value={pente} onChange={(p) => put(p, 0.6)()} options={PENTES} />;

  return (
    <GuidedScene
      id="droite-tore"
      figure={
        <div className="space-y-3">
          <Toile3D etroit={1.35} hauteur="var(--h-moyenne)" label={`Droite de pente ${f2(a, 3)} enroulée ${f2(reel, 1)} tours sur un tore`} camera={[2.2, -2.7, 2.1]}>
            <ParamSurface f={T} u={[0, TAU, 96]} v={[0, TAU, 40]} color={OBJET} opacity={0.36} deps={[]} />
            <Polyline3 points={Array.from({ length: 49 }, (_, i) => T(0, (TAU * i) / 48))} color={BORD} width={1} />
            <Polyline3 points={courbe} color={RESULTAT} width={reel > 12 ? 0.9 : 1.6} />
            <Point3 p={courbe[0]!} color={AIDE} size={0.06} />
            <Point3 p={courbe.at(-1)!} color={RESULTAT} size={0.06} />
          </Toile3D>
          <div className="grid grid-cols-[124px_minmax(0,1fr)] gap-3 sm:grid-cols-[220px_minmax(0,1fr)]">
            <Cadre titre="Le tore, déplié">
              <Plot xDomain={[-0.03, 1.03]} yDomain={[-0.03, 1.03]} width={260} height={260} padding={6} grid={false} ariaLabel="Carré dont les bords opposés sont collés ; la droite y devient des segments parallèles.">
                {[0, 1].flatMap((k) => [<Segment key={`v${k}`} a={[k, 0]} b={[k, 1]} color={k ? 'var(--line-strong)' : BORD} width={k ? 1.2 : 2.4} />, <Segment key={`h${k}`} a={[0, k]} b={[1, k]} color="var(--line-strong)" width={1.2} />])}
                {segments.map(([u0, v0, u1, v1], i) => <Segment key={i} a={[u0, v0]} b={[u1, v1]} color={RESULTAT} width={reel > 12 ? 1.1 : 2} />)}
                <Dot x={0} y={0} r={5} color={AIDE} />
              </Plot>
            </Cadre>
            <Cadre titre="Ses passages sur le cercle violet">
              <Plot xDomain={[-0.03, 1.03]} yDomain={[-1.2, 1.2]} width={480} height={120} padding={8} grid={false} ariaLabel={`${x.length} passages ; plus grand trou : ${f2(100 * trou, 1)} pour cent du cercle`}>
                <Segment a={[0, 0]} b={[1, 0]} color={BORD} width={2} />
                {x.map((v) => <Segment key={v} a={[v, -0.42]} b={[v, 0.42]} color={RESULTAT} width={1.8} />)}
                <Dot x={0} y={0} r={5} color={AIDE} />
                <Label x={0} y={-0.9} dy={6} text={`plus grand trou : ${f2(100 * trou, 1)} % du cercle`} size={14} color="var(--text-2)" />
              </Plot>
            </Cadre>
          </div>
        </div>
      }
      readings={[
        { label: 'Tours', value: f2(reel, 1), status: 'exact' },
        { label: 'Courbe', value: fermee ? `refermée après ${q} tours` : q === null ? 'ne se referme jamais' : 'pas encore refermée', status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, après assez de tours', 'Non, mais elle passe aussi près qu’on veut de chaque point', 'Non, et elle laisse une bande vide'],
          ok: 1,
          why: 'Elle ne se referme jamais, et elle finit par passer aussi près qu’on veut de n’importe quel point du tore : elle y est dense.',
        },
        {
          kind: 'geste',
          ask: 'Commence avec la pente $\\frac32$ : allonge la droite jusqu’à ce qu’elle se referme.',
          enter: put('3/2', 0.6),
          controls: allonger,
          done: pente === '3/2' && fermee,
          seen: 'Deux tours dans un sens, trois dans l’autre, et la voilà revenue à son point de départ. Continuer ne fait que repasser au même endroit.',
        },
        {
          kind: 'geste',
          ask: 'Même chose avec la pente $\\sqrt2$.',
          enter: put('racine', 0.6),
          controls: allonger,
          done: pente === 'racine' && n >= 20,
          seen: 'Elle repasse près du départ, jamais dessus. Le plus grand trou diminue toujours : aucune bande ne reste vide.',
        },
        {
          kind: 'geste',
          ask: 'Essaie une autre pente, et allonge la droite.',
          enter: put('racine', 12),
          controls: (
            <>
              {choisir}
              {allonger}
            </>
          ),
          done: pente !== 'racine' && (fermee || n >= 12),
          seen: 'Une pente fractionnaire se referme, une pente irrationnelle remplit. Il n’y a pas de cas intermédiaire.',
        },
        {
          kind: 'formule',
          enter: put('racine', 16),
          intro: 'La droite est un sous-groupe à un paramètre du tore :',
          formula: lignes(`${col(RESULTAT, 'H')}=\\{(e^{it},e^{i\\alpha t}):t\\in\\mathbb R\\}`, `${col(RESULTAT, 'H')}\\text{ fermé dans }${col(OBJET, '\\mathbb T^2')}\\iff\\alpha\\in\\mathbb Q`),
          legend: [
            { color: RESULTAT, text: 'Le sous-groupe engendré par une seule direction : une droite enroulée.' },
            { color: OBJET, text: 'Le tore, produit de deux cercles. Si $\\alpha$ est irrationnel, l’adhérence de $H$ est le tore entier.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'C’est pour cela que le résultat sur l’algèbre de Lie d’un groupe matriciel demande un groupe fermé. Quand la pente est irrationnelle, $H$ est une image de $\\mathbb R$ sans auto-intersection, mais ce n’est pas une sous-variété : près de chaque point, elle repasse une infinité de fois.',
          limits: 'Avec un nombre fini de tours, on ne peut pas voir la densité, seulement des trous qui rétrécissent. L’argument est le principe des tiroirs, appliqué aux passages sur le cercle violet.',
        },
      ]}
      libre={
        <>
          {choisir}
          {allonger}
        </>
      }
    />
  );
}
