/**
 * Niveaux d'une fonction : {x² + y² − z² = c}, puis {x² + y² + z² = c}. La surface n'est
 * singulière qu'au niveau c = 0, où le gradient s'annule. La flèche est le gradient au point du
 * niveau le plus proche de l'origine : sa longueur est 2√|c|. Tout est exact.
 */
import { useState } from 'react';
import { Arrow3, ParamSurface, Point3 } from '@/atlas-interactif/kit3d';
import { Choice, f2 } from '@/atlas-interactif/kit2d';
import { Lignes3 } from '@/formes/relief';
import { quadrillage, type Carte, type V3 } from '@/formes/geometrie';
import { TAU } from '@/formes/surfaces';
import { GuidedScene } from '../GuidedScene';
import { AIDE, col, lignes, OBJET, Reglage, RESULTAT, Toile3D } from '../kit';

type Fonction = 'moins' | 'plus';
const FONCTIONS: { id: Fonction; label: string }[] = [{ id: 'moins', label: '$x^2+y^2-z^2$' }, { id: 'plus', label: '$x^2+y^2+z^2$' }];
const Z = 1.25;
const FAUTE = '#d55181';

/** Morceaux du niveau c : un ou deux, paramétrés autour de l'axe. */
function morceaux(F: Fonction, c: number): { f: Carte; u: [number, number]; pli?: boolean }[] {
  if (F === 'plus') return c > 1e-9 ? [{ f: (s, a) => [Math.sqrt(c) * Math.sin(s) * Math.cos(a), Math.sqrt(c) * Math.sin(s) * Math.sin(a), Math.sqrt(c) * Math.cos(s)], u: [0, Math.PI] }] : [];
  if (c >= 0) return [{ f: (z, a) => [Math.sqrt(c + z * z) * Math.cos(a), Math.sqrt(c + z * z) * Math.sin(a), z], u: [-Z, Z] }];
  // Deux nappes : paramètre s avec z = ±√(−c)·ch s, régulier jusqu'au sommet.
  const m = Math.sqrt(-c);
  const s1 = Math.acosh(Math.max(1, Z / m));
  return [1, -1].map((signe) => ({ f: (s: number, a: number): V3 => [m * Math.sinh(s) * Math.cos(a), m * Math.sinh(s) * Math.sin(a), signe * m * Math.cosh(s)], u: [0, s1] as [number, number] }));
}

export default function Niveaux() {
  const [F, setF] = useState<Fonction>('moins');
  const [c, setC] = useState(0.6);
  const put = (f: Fonction, v: number) => () => {
    setF(f);
    setC(v);
  };
  const nul = Math.abs(c) < 0.012;
  const l = Math.sqrt(Math.abs(c));
  const proche: V3 = F === 'moins' && c < 0 ? [0, 0, l] : [l, 0, 0];
  const grad: V3 = F === 'moins' && c < 0 ? [0, 0, -2 * l] : [2 * l, 0, 0];
  // Plan tangent au point de la flèche : les directions orthogonales au gradient.
  const tangent: Carte = F === 'moins' && c < 0 ? (x, y) => [x, y, l] : (x, y) => [l, x, y];
  const pieces = morceaux(F, nul ? 0 : c);
  const nom = F === 'moins' ? 'x² + y² − z²' : 'x² + y² + z²';
  const forme = F === 'plus' ? (nul ? 'un point' : c > 0 ? 'une sphère' : 'vide') : nul ? 'un double cône' : c > 0 ? 'une nappe' : 'deux nappes';
  const reglerC = <Reglage label="Niveau $c$" value={c} min={F === 'plus' ? 0 : -0.8} max={0.8} onChange={setC} format={(v) => f2(v)} duree={4200} />;
  const choisir = <Choice name="Fonction" value={F} onChange={(f) => put(f, 0.6)()} options={FONCTIONS} />;

  return (
    <GuidedScene
      id="niveaux"
      figure={
        <Toile3D
          label={`Niveau ${f2(c)} de ${nom} : ${forme}`}
          camera={[4.3, -4.0, 2.2]}
          etroit={1.1}
          labels={[
            { id: 'o', p: [0, 0, 0], text: nul ? 'dF = 0' : '', color: FAUTE },
            { id: 'g', p: [proche[0] + grad[0] * 0.55, 0, proche[2] + grad[2] * 0.55], text: l > 0.16 ? 'grad F' : '', color: RESULTAT },
          ]}
        >
          {pieces.map(({ f, u }, i) => (
            <group key={i}>
              <ParamSurface f={f} u={[...u, 56]} v={[0, TAU, 72]} color={OBJET} opacity={0.6} deps={[F, c]} />
              <Lignes3 lignes={quadrillage(f, u, [0, TAU], 8, 18)} color="#dfe9f7" opacity={0.38} />
            </group>
          ))}
          {nul ? <Point3 p={[0, 0, 0]} color={FAUTE} size={0.075} /> : <Arrow3 a={proche} b={[proche[0] + grad[0] * 0.5, 0, proche[2] + grad[2] * 0.5]} color={RESULTAT} width={1.3} />}
          {!nul && (
            <>
              <ParamSurface f={tangent} u={[-0.55, 0.55, 1]} v={[-0.55, 0.55, 1]} color={AIDE} opacity={0.5} deps={[F, c]} />
              <Point3 p={proche} color={RESULTAT} size={0.045} />
            </>
          )}
        </Toile3D>
      }
      readings={[
        { label: 'Forme du niveau', value: forme, status: 'exact' },
        { label: 'Plus petit gradient sur le niveau', value: `$|\\nabla F|=${f2(nul ? 0 : 2 * l)}$`.replace(/(\d),(\d)/g, '$1{,}$2'), status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Oui : la formule est toujours la même', 'Non : une seule valeur de $c$ pose problème', 'Non : dès que $c$ devient négatif'],
          ok: 1,
          why: 'Un seul niveau est raté, $c=0$. Pour $c<0$ il y a deux morceaux au lieu d’un, mais chacun est parfaitement lisse.',
        },
        {
          kind: 'geste',
          ask: 'Baisse $c$ jusqu’à ce que la surface se pince.',
          enter: put('moins', 0.6),
          controls: reglerC,
          done: F === 'moins' && Math.abs(c) <= 0.02,
          seen: 'En $c=0$, deux cônes se touchent par la pointe. La flèche du gradient a rétréci jusqu’à disparaître au même endroit.',
        },
        {
          kind: 'geste',
          ask: 'Continue sous zéro. Que devient la surface ?',
          enter: put('moins', 0),
          controls: reglerC,
          done: F === 'moins' && c <= -0.25,
          seen: 'Elle s’est coupée en deux, et chaque morceau est de nouveau lisse. La forme change exactement quand on traverse la valeur interdite.',
        },
        {
          kind: 'geste',
          ask: 'Change un signe : prends $x^2+y^2+z^2$, puis baisse $c$ jusqu’à zéro.',
          enter: put('moins', 0.6),
          controls: (
            <>
              {choisir}
              {reglerC}
            </>
          ),
          done: F === 'plus' && c <= 0.02,
          seen: 'La sphère se réduit à un point : ce n’est plus une surface. Le coupable est le même, un gradient nul.',
        },
        {
          kind: 'formule',
          enter: put('moins', 0.45),
          intro: 'Il suffit donc de surveiller la différentielle de $F$ sur le niveau :',
          formula: lignes(`${col(RESULTAT, '\\mathrm dF_x\\neq0')}\\ \\text{ dès que }F(x)=c`, `\\Longrightarrow\\ ${col(OBJET, '\\{F=c\\}')}\\text{ est lisse}`, `${col(AIDE, 'T_x=\\ker \\mathrm dF_x')}`),
          legend: [
            { color: RESULTAT, text: 'Le gradient ne s’annule en aucun point du niveau : $c$ est une valeur régulière.' },
            { color: OBJET, text: 'Le niveau est alors une sous-variété, de dimension $3-1=2$.' },
            { color: AIDE, text: 'Son plan tangent : les directions où $F$ ne varie pas, orthogonales à la flèche. C’est le carré sarcelle.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'La preuve tient en une idée : là où $\\mathrm dF_x\\neq0$, on complète $F$ en un changement de coordonnées. Dans ces coordonnées, le niveau devient un morceau de plan.',
          limits: 'La condition suffit, elle n’est pas nécessaire : le niveau $0$ de $z^2$ est un plan, donc lisse, alors que le gradient de $z^2$ y est nul partout.',
        },
      ]}
      libre={
        <>
          {choisir}
          {reglerC}
        </>
      }
    />
  );
}
