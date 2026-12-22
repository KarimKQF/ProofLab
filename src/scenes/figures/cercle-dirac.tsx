/**
 * Dirac sur le cercle de rayon 1 : D = −i d/dt. Les solutions de Dψ = λψ sont ψ(t) = e^{iλt}.
 * La flèche est lue dans le repère qui tourne avec le cercle. Recollage ordinaire :
 * ψ(2π) = ψ(0), donc λ ∈ ℤ ; recollage tourné : ψ(2π) = −ψ(0), donc λ ∈ ℤ + ½.
 */
import { useState } from 'react';
import { Arrow, Choice, Circle, Dot, f2, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, OBJET, Reglage, RESULTAT, Spectre } from '../kit';
import { ecartSuite, suite, TAU } from '../math';

type Structure = 1 | -1;
const N = 28;

export default function CercleDirac() {
  const [st, setSt] = useState<Structure>(1);
  const [l, setL] = useState(0.3);
  const [disque, setDisque] = useState(false);
  const put = (a: Structure, b: number, d = false) => () => {
    setSt(a);
    setL(b);
    setDisque(d);
  };
  const offset = st === 1 ? 0 : 0.5;
  const valeurs = suite(offset, 1, 3);
  const ok = ecartSuite(l, offset, 1) < 0.026;
  // Flèche au point t : angle λt mesuré à partir de la direction sortante.
  const fleche = (t: number, r = 1.7, long = 0.5): [P2, P2] => {
    const p: P2 = [r * Math.cos(t), r * Math.sin(t)];
    const a = t + l * t;
    return [p, [p[0] + long * Math.cos(a), p[1] + long * Math.sin(a)]];
  };
  const [q0, d0] = fleche(0);
  const fin = l * TAU;
  const d1: P2 = [q0[0] + 0.5 * Math.cos(fin), q0[1] + 0.5 * Math.sin(fin)];
  const voulu: P2 = [q0[0] + st * 0.5, q0[1]];

  const choisir = (
    <Choice
      name="Recollage"
      value={st}
      onChange={setSt}
      options={[
        { id: 1, label: 'Ordinaire : revenir égal' },
        { id: -1, label: 'Tourné : revenir opposé' },
      ]}
    />
  );
  const regler = <Reglage label="Valeur propre essayée λ" value={l} min={-3} max={3} step={0.05} onChange={setL} format={(v) => f2(v)} jouer={false} />;

  return (
    <GuidedScene
      id="cercle-dirac"
      figure={
        <>
          <Cadre>
            <Plot xDomain={[-3.9, 3.9]} yDomain={[-2.45, 2.45]} width={760} height={478} padding={6} grid={false} ariaLabel={`Un spineur le long du cercle, pour λ = ${f2(l)}. ${ok ? 'Il se recolle.' : 'Il ne se recolle pas.'}`}>
              {disque && <Circle c={[0, 0]} r={1.7} color="none" fill={AIDE} />}
              {disque &&
                Array.from({ length: 49 }, (_, k) => [((k % 7) - 3) * 0.48, (Math.floor(k / 7) - 3) * 0.48] as P2)
                  .filter(([x, y]) => Math.hypot(x, y) < 1.45)
                  .map(([x, y]) => <Arrow key={`${x},${y}`} a={[x - 0.13, y]} b={[x + 0.13, y]} color={AIDE} width={1.4} />)}
              <Circle c={[0, 0]} r={1.7} color="var(--line-strong)" width={2} />
              {Array.from({ length: N - 1 }, (_, k) => (TAU * (k + 1)) / N).map((t) => {
                const [a, b] = fleche(t);
                return <Arrow key={t} a={a} b={b} color={OBJET} width={1.9} />;
              })}
              <Segment a={[q0[0], -0.62]} b={[q0[0], 0.62]} color={BORD} width={2} dash="5 4" />
              <Label x={q0[0]} y={0} text="recollage" anchor="end" dx={-10} dy={5} color="var(--text-2)" />
              <Arrow a={q0} b={d0} color={AIDE} width={3} />
              {st === -1 && <Arrow a={q0} b={voulu} color={BORD} width={2} dash="4 3" />}
              <Arrow a={q0} b={d1} color={RESULTAT} width={3.2} />
              <Dot x={q0[0]} y={q0[1]} r={5} color="var(--text)" />
              <Label x={2.6} y={2.2} text="départ" color={AIDE} dx={16} />
              <Dot x={2.6} y={2.24} r={4.5} color={AIDE} />
              <Label x={2.6} y={1.9} text="arrivée" color={RESULTAT} dx={16} />
              <Dot x={2.6} y={1.94} r={4.5} color={RESULTAT} />
              {st === -1 && (
                <>
                  <Label x={2.6} y={1.6} text="attendu" color={BORD} dx={16} />
                  <Dot x={2.6} y={1.64} r={4.5} color={BORD} />
                </>
              )}
            </Plot>
          </Cadre>
          <Spectre titre="Valeurs propres permises" valeurs={valeurs} essai={l} rayon={3.2} ok={ok} />
        </>
      }
      note={disque ? 'La flèche du bord est lue dans le repère qui tourne avec le cercle, avec le demi-angle propre aux spineurs.' : undefined}
      readings={[
        { label: 'Tour du spineur', value: `${f2(l * 360, 0)}° pour un tour de cercle`, status: 'exact' },
        { label: 'Recollage', value: ok ? 'il se referme' : 'il ne se referme pas', status: 'exact' },
      ]}
      steps={[
        {
          kind: 'predire',
          choices: ['Toujours le même', 'Toujours l’opposé', 'Cela dépend de la façon de recoller'],
          ok: 2,
          why: 'Le cercle a deux structures spin. Avec l’une, le spineur doit revenir égal ; avec l’autre, il doit revenir opposé. Les valeurs propres ne sont pas les mêmes.',
        },
        {
          kind: 'geste',
          ask: 'Le spineur doit revenir égal à lui-même. Cherche une valeur de λ qui convient.',
          enter: put(1, 0.3),
          controls: regler,
          done: ok && st === 1,
          seen: 'Il se referme pour $\\lambda$ entier, et seulement pour ces valeurs : ce sont les valeurs propres de $D$.',
        },
        {
          kind: 'geste',
          ask: 'Change de recollage : il doit maintenant revenir opposé. Cherche λ.',
          enter: put(-1, 0),
          controls: regler,
          done: ok && st === -1,
          seen: 'Cette fois $\\lambda$ est un demi-entier : $\\pm\\tfrac12,\\pm\\tfrac32,\\dots$ Zéro n’est plus permis.',
        },
        {
          kind: 'geste',
          ask: 'Remplis le cercle par un disque, avec un spineur constant dedans. Quel recollage lit-on au bord ?',
          enter: put(1, -0.5, true),
          controls: choisir,
          done: st === -1,
          seen: 'Le recollage tourné. Le repère du bord fait un tour ; le spineur constant, lu dans ce repère, n’en fait qu’un demi : $\\lambda=\\pm\\tfrac12$.',
        },
        {
          kind: 'formule',
          enter: put(-1, 0.5),
          intro: 'Sur le cercle de longueur $2\\pi$, l’opérateur de Dirac est une simple dérivée :',
          formula: `D=-i\\,\\frac{d}{dt},\\qquad ${col(OBJET, '\\psi(t)=e^{i\\lambda t}')},\\qquad ${col(RESULTAT, '\\psi(2\\pi)')}=${col(BORD, '\\pm')}\\,${col(AIDE, '\\psi(0)')}`,
          legend: [
            { color: OBJET, text: 'Le spineur le long du cercle : une flèche qui tourne régulièrement.' },
            { color: BORD, text: 'Le recollage choisi : c’est la structure spin.' },
            { color: RESULTAT, text: 'Signe $+$ : $\\lambda\\in\\mathbb Z$. Signe $-$ : $\\lambda\\in\\mathbb Z+\\tfrac12$.' },
            { color: AIDE, text: 'Pour le bord du disque unité, la plus petite valeur est $\\tfrac12$, la moitié de la courbure moyenne $H=1$. Retiens ce $H/2$ : il revient dans tout le parcours.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'On résout $-i\\psi\'=\\lambda\\psi$, puis on impose le recollage. Les deux listes de valeurs propres tombent, et les exponentielles forment une base hilbertienne.',
          limits: 'Le curseur n’essaie que des $\\lambda$ réels, un par un. Que toutes les valeurs propres soient réelles vient de la symétrie de $D$ ; qu’il n’y en ait pas d’autres vient du calcul complet.',
        },
      ]}
      libre={
        <>
          {choisir}
          {regler}
        </>
      }
    />
  );
}
