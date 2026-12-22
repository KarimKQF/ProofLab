/**
 * Condition au bord pour Dirac, en dimension 1. Sur [0, 1], ψ a deux composantes et
 * D = −J d/dx avec J² = −1. Dψ = λψ équivaut à ψ(x) = R(λx) ψ(0) : ψ tourne sans changer de
 * longueur. Fixer tout ψ en un bout le rend nul partout ; fixer sa direction (la moitié des
 * composantes) à chaque bout donne une suite de valeurs λ = α₁ − α₀ + kπ.
 */
import { useState } from 'react';
import { Arrow, Dot, f2, Label, Plot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { GuidedScene } from '../GuidedScene';
import { AIDE, BORD, Cadre, col, OBJET, Reglage, RESULTAT, Spectre } from '../kit';
import { ecartSuite, suite } from '../math';

const RAD = Math.PI / 180;
const A0 = 70;
const LARG = 6;
const deg = (v: number) => `${Math.round(v)}°`;

export default function ProjecteursBord() {
  const [r, setR] = useState(1);
  const [l, setL] = useState(1.6);
  const [a1, setA1] = useState(110);
  const [mode, setMode] = useState<'tout' | 'moitie'>('moitie');
  const [suivre, setSuivre] = useState(false);
  const put = (a: number, b: number, c: number, md: 'tout' | 'moitie', s = false) => () => {
    setR(a);
    setL(b);
    setA1(c);
    setMode(md);
    setSuivre(s);
  };
  const offset = (a1 - A0) * RAD;
  const lam = suivre ? offset : l;
  const ok = mode === 'moitie' && r > 0.02 && ecartSuite(lam, offset, Math.PI) < 0.035;
  const at = (x: number): P2 => [r * Math.cos(A0 * RAD + lam * x), r * Math.sin(A0 * RAD + lam * x)];
  const trait = (x: number, a: number): [P2, P2] => [[x - 1.12 * Math.cos(a), -1.12 * Math.sin(a)], [x + 1.12 * Math.cos(a), 1.12 * Math.sin(a)]];

  const longueur = <Reglage label="Longueur du spineur au bord gauche" value={r} min={0} max={1} step={0.01} onChange={setR} format={(v) => f2(v)} jouer={false} />;
  const essayer = <Reglage label="Valeur essayée λ" value={l} min={-6} max={6} step={0.02} onChange={(v) => { setSuivre(false); setL(v); }} format={(v) => f2(v)} jouer={false} />;
  const tourner = <Reglage label="Direction imposée à droite" value={a1} min={20} max={200} step={1} onChange={setA1} format={deg} jouer={false} />;

  return (
    <GuidedScene
      id="projecteurs-bord"
      figure={(m) => (
        <>
          <Cadre titre="Le spineur le long du segment, d’un bord à l’autre">
            <Plot xDomain={[-1.35, LARG + 1.35]} yDomain={[-1.5, 1.5]} width={760} height={270} padding={6} grid={false} ariaLabel={`Spineur sur un segment, λ = ${f2(lam)}. ${mode === 'moitie' ? (ok ? 'La condition est satisfaite aux deux bouts.' : 'La condition de droite n’est pas satisfaite.') : ''}`}>
              <Segment a={[0, 0]} b={[LARG, 0]} color="var(--line-strong)" width={2} />
              {mode === 'moitie' && (
                <>
                  <Segment a={trait(0, A0 * RAD)[0]} b={trait(0, A0 * RAD)[1]} color={BORD} width={3} />
                  <Segment a={trait(LARG, a1 * RAD)[0]} b={trait(LARG, a1 * RAD)[1]} color={BORD} width={3} />
                </>
              )}
              {Array.from({ length: 13 }, (_, k) => k / 12).map((x) => {
                const v = at(x);
                const p: P2 = [LARG * x, 0];
                if (r < 0.015) return <Dot key={x} x={p[0]} y={0} r={3.5} color={OBJET} />;
                const bout = x === 1 && mode === 'moitie';
                return <Arrow key={x} a={p} b={[p[0] + 0.92 * v[0], 0.92 * v[1]]} color={bout ? (ok ? AIDE : RESULTAT) : OBJET} width={x === 0 || x === 1 ? 3 : 1.9} />;
              })}
              <Label x={0} y={-1.32} text="bord gauche" anchor="middle" color="var(--text-2)" />
              <Label x={LARG} y={-1.32} text="bord droit" anchor="middle" color="var(--text-2)" />
            </Plot>
          </Cadre>
          {mode === 'moitie' && m.kind !== 'predire' && <Spectre titre="Valeurs propres permises par la condition au bord" valeurs={suite(offset, Math.PI, 6.2)} essai={lam} rayon={6.4} ok={ok} />}
        </>
      )}
      readings={
        mode === 'tout'
          ? [{ label: 'Longueur du spineur, partout', value: `$${f2(r)}$`, status: 'exact' }]
          : [
              { label: 'Au bord droit', value: ok ? 'la direction est la bonne' : 'la direction ne convient pas', status: 'exact' },
              { label: '$\\lambda$', value: `$${f2(lam)}$`, status: 'exact' },
            ]
      }
      steps={[
        {
          kind: 'predire',
          choices: ['Oui, comme pour le laplacien', 'Non, seulement la moitié', 'Non, on ne peut rien fixer'],
          ok: 1,
          why: 'L’équation de Dirac est d’ordre un. Fixer tout le spineur au bord ne laisse que la solution nulle ; en fixer la moitié donne un spectre discret.',
        },
        {
          kind: 'geste',
          ask: 'Annule tout le spineur au bord gauche. Que devient-il ailleurs ?',
          enter: put(1, 2.2, 110, 'tout'),
          controls: longueur,
          done: r <= 0.02,
          seen: 'Il s’annule partout. L’équation $D\\psi=\\lambda\\psi$ fait tourner $\\psi$ sans changer sa longueur : tout fixer, c’est trop demander.',
        },
        {
          kind: 'geste',
          ask: 'N’impose que la direction, aux deux bouts (traits violets). Cherche un λ qui convient.',
          enter: put(1, 1.6, 110, 'moitie'),
          controls: essayer,
          done: ok,
          seen: 'Il en existe, bien séparés les uns des autres. Une condition sur la moitié du spineur suffit, et elle donne un spectre discret.',
        },
        {
          kind: 'geste',
          ask: 'Fais tourner la direction imposée à droite.',
          enter: put(1, 0.7, 110, 'moitie', true),
          controls: tourner,
          done: Math.abs(a1 - 110) >= 40,
          seen: 'Toutes les valeurs propres glissent ensemble. La condition au bord fait partie du problème : la changer change le spectre.',
        },
        {
          kind: 'formule',
          enter: put(1, 0.7, 110, 'moitie', true),
          intro: 'En toute dimension, une symétrie $\\chi$ du spineur au bord ($\\chi^2=1$) le coupe en deux moitiés. On annule l’une, on laisse l’autre libre :',
          formula: `${col(BORD, 'P_{+}\\psi=0\\ \\text{au bord}')},\\qquad ${col(BORD, 'P_\\pm')}=\\tfrac12(1\\pm\\chi)`,
          legend: [
            { color: BORD, text: 'La moitié fixée. Ici : ce qui dépasse du trait violet.' },
            { color: OBJET, text: 'La moitié libre $P_-\\psi$ : la longueur le long du trait.' },
            { color: AIDE, text: 'Comme $\\chi$ anticommute avec la normale, le terme de bord $\\langle\\nu\\cdot\\psi,\\varphi\\rangle$ s’annule : $D$ reste symétrique.' },
          ],
        },
        {
          kind: 'preuve',
          body: 'Le résultat démontre les trois points utiles : $P_\\pm$ sont des projecteurs orthogonaux, ils coupent le spineur en deux moitiés de même dimension, et le terme de bord disparaît.',
          limits: 'En dimension 1, tout se calcule à la main. En dimension supérieure, montrer que le spectre est discret demande une estimation elliptique : le jeu la cite, il ne la démontre pas.',
        },
      ]}
      libre={
        <>
          {essayer}
          {tourner}
          {longueur}
        </>
      }
    />
  );
}
