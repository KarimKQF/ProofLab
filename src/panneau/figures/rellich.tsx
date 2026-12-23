/**
 * Compacité dans L² : la matrice des distances entre les termes d'une suite. Avec une borne sur
 * les dérivées, des paquets de termes se rapprochent ; sans elle, toutes les distances valent 1.
 * Les normes et les distances viennent de l'orthogonalité des sinus : elles sont exactes.
 */
import type { ReactNode } from 'react';
import { Curve, Dot, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { courbe, integrale, Matrice, Nom, Pile } from '../communs';
import { AIDE, Constat, FAUX, Graphe, net, OBJET, Partie, Regle, REPERE } from '../outils';

interface Etat { bornee: boolean; n: number; h: number }
const A = 0.7;
const B = 0.95;
const N = 12;
const signe = (n: number) => (n % 2 ? -1 : 1);
const u = (e: Etat, x: number, n = e.n): number => (x <= 0 || x >= 1 ? 0 : e.bornee ? signe(n) * A * Math.sin(Math.PI * x) + (B * Math.sin((n + 1) * Math.PI * x)) / (n + 1) : Math.sin(n * Math.PI * x));
/** ‖u_n'‖ dans L². */
const pente = (e: Etat, n = e.n) => (e.bornee ? Math.PI * Math.sqrt((A * A + B * B) / 2) : (n * Math.PI) / Math.SQRT2);
const normeL2 = (e: Etat, n = e.n) => (e.bornee ? Math.sqrt((A * A + (B / (n + 1)) ** 2) / 2) : Math.SQRT1_2);
const distance = (e: Etat, n: number, m: number) => (n === m ? 0 : e.bornee ? Math.sqrt(((signe(n) - signe(m)) ** 2 * A * A + (B / (n + 1)) ** 2 + (B / (m + 1)) ** 2) / 2) : 1);
const translate = (e: Etat, h: number, n = e.n) => Math.sqrt(integrale((x) => (u(e, x + h, n) - u(e, x, n)) ** 2, -Math.abs(h), 1 + Math.abs(h), 900));
const PAIRS = new Set(Array.from({ length: N }, (_, i) => i).filter((i) => i % 2 === 1));

const Estompe = ({ montre, children }: { montre: ReadonlySet<string>; children: ReactNode }) => <div style={{ opacity: net(montre, 'distances') ? 1 : 0.45, transition: 'opacity 0.2s' }}>{children}</div>;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { n, h, bornee } = etat;
  const m = Array.from({ length: N }, (_, i) => Array.from({ length: N }, (_, j) => distance(etat, i + 1, j + 1)));
  const saut = montre.has('saut');
  return (
    <Pile>
      <Graphe x={[-0.22, 1.22]} y={[-1.35, 1.95]} hauteur={196} titre={saut ? 'v = 1, prolongée par 0' : `uₙ pour n = ${n}, prolongée par 0`} gradue={[[0, '0'], [1, '1']]} label={`Terme u_n pour n = ${n}, et son translaté de h = ${h.toFixed(2)}.`}>
        {saut ? (
          <g>
            <Segment a={[-0.22, 0]} b={[0, 0]} color={OBJET} width={2.6} /><Segment a={[0, 1]} b={[1, 1]} color={OBJET} width={2.6} /><Segment a={[1, 0]} b={[1.22, 0]} color={OBJET} width={2.6} />
            {[0, 1].map((x) => <g key={x}><Segment a={[x, 0]} b={[x, 1]} color={FAUX} width={2} dash="4 4" /><Dot x={x} y={1} r={5} color={FAUX} /></g>)}
          </g>
        ) : (
          <>
            {[2, 4, 6].map((k) => k !== n && <Partie key={k} montre={montre} cles="suite"><g opacity={0.28}><Curve points={courbe((x) => u(etat, x, k), 0, 1)} color={OBJET} width={1.4} /></g></Partie>)}
            <Partie montre={montre} cles="translate"><Curve points={courbe((x) => u(etat, x + h), -h, 1 - h, 300)} color={REPERE} width={1.9} dash="6 4" /><Nom montre={montre} cle="translate" x={1.22} y={1.95} dx={-6} dy={18} anchor="end" text={`translatée de h = ${h.toFixed(2).replace('.', ',')}`} color={REPERE} size={14.5} /></Partie>
            <Partie montre={montre} cles="suite"><Curve points={[[-0.22, 0], ...courbe((x) => u(etat, x), 0, 1, 360), [1.22, 0]] as P2[]} color={bornee ? OBJET : FAUX} width={2.5} /></Partie>
          </>
        )}
      </Graphe>
      <Estompe montre={montre}>
        <Matrice m={m} max={Math.max(1, Math.SQRT2 * A)} color={bornee ? AIDE : FAUX} titre="distances entre uₙ et uₘ dans L²" label="Matrice des distances entre les douze premiers termes." marque={bornee ? PAIRS : undefined} />
      </Estompe>
      <Constat>{bornee ? 'Case vide : termes proches. Ceux de rang pair (encadrés) se rapprochent entre eux.' : 'Hors de la diagonale, toutes les distances valent 1.'}</Constat>
    </Pile>
  );
}

const R = (e: Etat) => Math.hypot(pente(e), normeL2(e, 1));
/** Plus grand rapport |u(x) − u(y)| / √|x − y| sur une grille. */
const module = (e: Etat) => {
  let r = 0;
  for (let i = 0; i <= 40; i++) for (let j = 0; j < i; j++) r = Math.max(r, Math.abs(u(e, i / 40) - u(e, j / 40)) / Math.sqrt((i - j) / 40));
  return r;
};
export default definir<Etat>({
  titre: 'des termes qui se rapprochent, ou jamais',
  portee: 'On compare les douze premiers termes d’une suite particulière. La compacité parle de toutes les suites bornées à la fois.',
  situations: [
    { id: 'bornee', nom: 'Dérivées bornées', etat: { bornee: true, n: 5, h: 0.06 }, voir: 'La suite saute d’un profil à l’autre, avec de petites oscillations. Elle ne converge pas, mais les termes de rang pair se rapprochent les uns des autres.' },
    { id: 'oscille', nom: 'Dérivées non bornées', etat: { bornee: false, n: 5, h: 0.06 }, voir: '$\\sin(n\\pi x)$ oscille de plus en plus vite : deux termes distincts sont toujours à distance $1$. Aucune sous-suite ne converge.' },
  ],
  lectures: {
    'rellich.intermediaire': {
      'h-borne': { montre: 'suite', constat: (e) => si(e.bornee, `$\\|u_n\\|_{H^1}\\le R=${nb(R(e))}$ pour tout $n$`, `$\\|u_n'\\|_{L^2}=${nb(pente(e))}$ pour $n=${e.n}$, et cela croît comme $n$`) },
      'd-H10': { montre: 'suite', constat: () => vrai('$u_n$ s’annule aux deux bouts') },
      prol: { montre: 'suite', constat: () => vrai('le prolongement reste continu : la fonction touche $0$ aux bouts') },
      tr: { montre: 'translate', constat: (e) => vrai(`$${nb(translate(e, e.h), 3)}\\le${nb(e.h)}\\times${nb(pente(e))}=${nb(e.h * pente(e), 3)}$`), voir: 'La distance entre la courbe et sa translatée se paie avec la pente.' },
      'borne-L2': { montre: 'suite', constat: (e) => vrai(`$\\|u_n\\|_{L^2}\\le${nb(normeL2(e, 1))}$`) },
      equi: { montre: 'translate', constat: (e) => { const s = Math.max(...Array.from({ length: 24 }, (_, i) => translate(e, e.h, i + 1))); return si(e.bornee, `au pire $${nb(s, 3)}$, et $Rh=${nb(R(e) * e.h, 3)}$`, `parmi les $24$ premiers termes, l’un s’écarte déjà de $${nb(s)}$ ; pour $n$ assez grand, un petit $h$ ne suffit jamais`); } },
      ext: { montre: 'distances', constat: (e) => si(e.bornee, `les rangs pairs : $\\|u_{10}-u_{12}\\|=${nb(distance(e, 10, 12), 3)}$`, 'toutes les distances valent $1$') },
      aa: { montre: 'suite', constat: (e) => vrai(`plus grand rapport mesuré : $${nb(module(e))}\\le${nb(pente(e))}$`) },
      'aa-ext': { montre: 'distances suite', constat: (e) => si(e.bornee, 'les rangs pairs tendent uniformément vers $0{,}7\\sin(\\pi x)$', 'aucune sous-suite ne converge') },
      fin: { montre: 'distances', constat: (e) => si(e.bornee, 'ici, les rangs pairs', 'cette suite n’a aucune sous-suite convergente') },
      'x-borne-L2': { montre: 'distances suite', constat: (e) => si(e.bornee, 'vrai pour cette suite, dont les dérivées sont bornées', '$\\|u_n\\|_{L^2}=\\frac1{\\sqrt2}$ pour tout $n$, et toutes les distances valent $1$') },
      'x-prol-H1': { montre: 'saut', constat: () => faux('pour $v=1$, le prolongement saute en $0$ et en $1$ : sa dérivée n’est pas une fonction de $L^2$') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 1 + Math.floor(11 * r()), h: 0.02 + 0.16 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Rang $n$" value={etat.n} min={1} max={12} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />
      <Regle label="Translation $h$" value={etat.h} min={0} max={0.2} step={0.01} onChange={(h) => change({ ...etat, h })} />
    </>
  ),
});
