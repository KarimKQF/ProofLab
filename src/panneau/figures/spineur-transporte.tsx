/**
 * Le terme de courbure de la formule de Lichnerowicz, en dimension 3. En relief : on transporte un
 * vecteur le long d'une petite boucle du plan (e₁, e₂) ; il revient tourné, et un spineur revient
 * tourné de la moitié. En dessous : la somme (1/8) Σ R_ijkl e_i·e_j·e_k·e_l, comptée avec de vraies
 * matrices, paquet par paquet.
 */
import { f2, Segment } from '@/atlas-interactif/kit2d';
import { Arrow3, ParamSurface, Polyline3 } from '@/atlas-interactif/kit3d';
import { memo } from '../alea';
import { Barres, Nom, Pile } from '../communs';
import { add3, cross, dot3, nb, rotation, unit3, type V3 } from '../geometrie';
import { AIDE, Graphe, GRIS, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { courbure3, sommes, type Courbure3 } from '../spineurs';
import { definir, faux, si, vrai } from '../types';

interface Etat { a: number; b: number; c: number; t: number }

const C = 0.72;
const DEPART: V3 = [1, 0.35, 0];
interface Tour { points: V3[]; vecteurs: V3[]; normales: V3[]; angle: number }
/** Transport le long d'un carré tracé sur une surface de courbure k au centre. */
const tour = memo((k: number): Tour => {
  const w = Math.sqrt(Math.abs(k));
  const q = k < 0 ? -1 : 1;
  // Un dôme pour k > 0, une selle pour k < 0.
  const z = (x: number, y: number) => -(w / 2) * (x * x + q * y * y);
  const pt = (x: number, y: number): V3 => [x, y, z(x, y)];
  const nr = (x: number, y: number): V3 => unit3([w * x, w * q * y, 1]);
  const N = 60;
  const coins: [number, number][] = [[-C, -C], [C, -C], [C, C], [-C, C], [-C, -C]];
  const out: Tour = { points: [], vecteurs: [], normales: [], angle: 0 };
  let v: V3 = [0, 0, 0];
  for (let i = 0; i < 4; i++) {
    for (let j = i === 0 ? 0 : 1; j <= N; j++) {
      const x = coins[i]![0] + ((coins[i + 1]![0] - coins[i]![0]) * j) / N;
      const y = coins[i]![1] + ((coins[i + 1]![1] - coins[i]![1]) * j) / N;
      const n = nr(x, y);
      if (out.points.length === 0) v = unit3(add3(DEPART, n, -dot3(DEPART, n)));
      else {
        const m = out.normales.at(-1)!;
        const axe = cross(m, n);
        const s = Math.hypot(...axe);
        if (s > 1e-12) v = rotation(axe, Math.asin(Math.min(1, s)), v);
      }
      out.points.push(pt(x, y));
      out.normales.push(n);
      out.vecteurs.push(v);
    }
  }
  const [v0, n0] = [out.vecteurs[0]!, out.normales[0]!];
  out.angle = Math.atan2(dot3(cross(v0, v), n0), dot3(v0, v));
  return out;
});
const lire = memo((a: number, b: number, c: number, t: number) => {
  const K: Courbure3 = courbure3(a, b, c, t);
  return { K, S: sommes(K) };
});
const L = (e: Etat) => lire(e.a, e.b, e.c, e.t);
const degres = (x: number) => `$${nb((180 * x) / Math.PI, 0)}°$`;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { K, S } = L(etat);
  const k = Math.round(1000 * K.plan12) / 1000;
  const T = tour(k);
  const w = Math.sqrt(Math.abs(k));
  const q = k < 0 ? -1 : 1;
  const z0 = 0.15;
  const mont = (p: V3): V3 => [1.35 * p[0], 1.35 * p[1], 1.35 * p[2] + z0];
  const surf = (x: number, y: number): V3 => mont([x, y, -(w / 2) * (x * x + q * y * y)]);
  const [p0, n0, v0] = [T.points[0]!, T.normales[0]!, T.vecteurs[0]!];
  const fleche = (p: V3, v: V3, l: number): [V3, V3] => { const a = add3(mont(p), T.normales[0]!, 0.012); return [a, add3(a, v, l)]; };
  const demi = rotation(n0, T.angle / 2, v0);
  const fin = T.vecteurs.at(-1)!;
  const trio = [1, 2, 3].map((l) => [K.R(1, 2, 3, l), K.R(2, 3, 1, l), K.R(3, 1, 2, l)] as const);
  const mx = Math.max(0.25, ...trio.flat().map(Math.abs)) * 1.25;
  const paquets = [S.ki, S.kj, S.distincts, S.total];
  const my = Math.max(0.2, ...paquets.map(Math.abs)) * 1.55;
  const bas = Math.min(0, ...paquets) < -1e-9 ? -my : -0.25 * my;
  const boucle = net(montre, 'boucle');
  return (
    <Pile>
      <Toile
        label={`Transport le long d'une boucle : le vecteur revient tourné de ${f2((180 * T.angle) / Math.PI, 0)} degrés, le spineur de la moitié.`}
        camera={[-1.5, -2.7, 3]}
        labels={[
          nom('v', add3(mont(p0), v0, T.angle < -0.12 ? 1.12 : 0.72), 'départ', OBJET),
          ...(Math.abs(T.angle) > 0.12 ? [nom('f', add3(mont(p0), fin, 0.72), 'vecteur', RESULTAT), nom('s', add3(mont(p0), demi, 0.9), 'spineur', AIDE)] : []),
          nom('e1', mont(T.points[47]!), 'e₁', encre),
          nom('e2', mont(T.points[82]!), 'e₂', encre),
        ]}
      >
        <ParamSurface f={surf} u={[-1.05, 1.05, 40]} v={[-1.05, 1.05, 40]} color={GRIS} opacity={0.42} deps={[k]} />
        <Polyline3 points={T.points.map((p, i) => add3(mont(p), T.normales[i]!, 0.012))} color={encre} width={boucle ? 2.4 : 1.4} />
        {T.points.map((p, i) => (i % 20 === 0 && i > 0 && i < T.points.length - 1 ? <Arrow3 key={i} a={add3(mont(p), T.normales[i]!, 0.012)} b={add3(add3(mont(p), T.normales[i]!, 0.012), T.vecteurs[i]!, 0.3)} color={GRIS} width={0.9} /> : null))}
        <Arrow3 a={fleche(p0, v0, 0.62)[0]} b={fleche(p0, v0, 0.62)[1]} color={OBJET} width={2} />
        {Math.abs(T.angle) > 1e-3 && <Arrow3 a={fleche(p0, fin, 0.62)[0]} b={fleche(p0, fin, 0.62)[1]} color={RESULTAT} width={2} />}
        {Math.abs(T.angle) > 1e-3 && <Arrow3 a={fleche(p0, demi, 0.8)[0]} b={fleche(p0, demi, 0.8)[1]} color={AIDE} width={1.4} />}
      </Toile>
      <Graphe x={[0, 12]} y={[-mx, 1.55 * mx]} hauteur={150} titre="trois termes qui s’annulent, pour l = 1, 2, 3" gradue={[[2, 'l = 1'], [6, 'l = 2'], [10, 'l = 3']]} base={-mx * 0.98} label="Les trois termes de l'identité de Bianchi.">
        <Partie montre={montre} cles="bianchi">
          <Segment a={[0.3, 0]} b={[11.7, 0]} color="var(--line-strong)" width={1} />
          {trio.map((v, l) => <Barres key={l} v={v} color={(i) => [OBJET, REPERE, AIDE][i]!} k0={1 + 4 * l} />)}
        </Partie>
      </Graphe>
      <Graphe x={[0.3, 4.7]} y={[bas, my]} hauteur={158} titre="la somme, paquet par paquet" gradue={[[1, 'k = i'], [2, 'k = j'], [3, 'i, j, k distincts'], [4, 'total']]} base={bas * 0.98} label="Contribution de chaque paquet de termes.">
        <Segment a={[0.3, 0]} b={[4.7, 0]} color="var(--line-strong)" width={1} />
        {paquets.map((v, i) => <Partie key={i} montre={montre} cles={['ricci', 'ricci', 'bianchi', 'total'][i]!}><Barres v={[v]} k0={i + 1} largeur={0.5} color={i === 3 ? RESULTAT : i === 2 ? GRIS : OBJET} /></Partie>)}
        {paquets.map((v, i) => <Nom key={i} montre={montre} cle={['ricci', 'ricci', 'bianchi', 'total'][i]!} x={i + 1} y={Math.max(0, v)} dy={-6} anchor="middle" text={i === 3 ? `R/4 = ${f2(v)}` : f2(v)} size={15} color={i === 3 ? RESULTAT : 'var(--text-2)'} />)}
      </Graphe>
    </Pile>
  );
}

const plat = (e: Etat) => Math.max(Math.abs(e.a), Math.abs(e.b), Math.abs(e.c)) < 1e-9;
const moitie = (e: Etat) => `après le tour, le vecteur a tourné de ${degres(tour(Math.round(1000 * L(e).K.plan12) / 1000).angle)} et le spineur de ${degres(tour(Math.round(1000 * L(e).K.plan12) / 1000).angle / 2)}`;

export default definir<Etat>({
  titre: 'un tour, et ce qu’il en reste',
  portee: 'En un point d’une variété de dimension $3$, avec des spineurs de $\\mathbb C^2$. Les sommes sont calculées sur les $81$ termes. La surface dessinée a, au centre, la courbure du plan $(e_1,e_2)$.',
  situations: [
    { id: 'positive', nom: 'Courbures positives', etat: { a: 1.1, b: 0.5, c: 0.8, t: 0.7 }, voir: 'Le vecteur revient tourné, et le spineur de la moitié. Dans la somme, il ne reste que les termes $k=i$ et $k=j$.' },
    { id: 'plate', nom: 'Espace plat', etat: { a: 0, b: 0, c: 0, t: 0.7 }, voir: 'Tout revient en place : les dérivées commutent, et le terme de courbure disparaît.' },
    { id: 'melangee', nom: 'Courbures de signes mêlés', etat: { a: -1.4, b: 0.6, c: -0.3, t: 0.4 }, voir: 'Dans une selle, le vecteur tourne dans l’autre sens. Ici $R<0$ : le terme ajouté à $\\nabla^*\\nabla$ est négatif.' },
  ],
  lectures: {
    'lichnerowicz.difficile': {
      'h-rep': { montre: 'boucle', constat: () => vrai() },
      'h-RS': { montre: 'boucle', constat: (e) => vrai(plat(e) ? 'courbure nulle' : 'le spineur tourne deux fois moins que le vecteur') },
      carre: { montre: 'boucle', constat: () => vrai(), voir: 'Avancer selon $e_1$ puis $e_2$, ou dans l’autre ordre, ne donne pas le même spineur : l’écart est $R^S(e_1,e_2)\\psi$.' },
      laplacien: { horsFigure: 'C’est l’écriture de $\\nabla^*\\nabla$ dans un repère parallèle en $p$. La figure ne montre que le terme de courbure.' },
      quatre: { montre: 'total', constat: (e) => si(L(e).S.reste < 1e-9, `la somme des $81$ termes vaut $${nb(L(e).S.total, 3)}$ fois l’identité`) },
      bianchi: { montre: 'bianchi', constat: (e) => si(L(e).S.norme < 1e-9, `pour $l=1$ : $${[[1, 2, 3], [2, 3, 1], [3, 1, 2]].map(([i, j, k], n) => { const v = L(e).K.R(i!, j!, k!, 1); return `${n && v >= 0 ? '+' : ''}${nb(v, 3)}`; }).join('')}=0$`), voir: 'Dans chaque groupe, les trois barres se compensent.' },
      ricci: { montre: 'ricci', constat: (e) => si(Math.abs(L(e).S.ki + L(e).S.kj - L(e).S.total) < 1e-9, `$${nb(L(e).S.ki, 3)}+${nb(L(e).S.kj, 3)}$ : les deux paquets sont égaux`.replace('+-', '-')) },
      scal: { montre: 'ricci total', constat: (e) => vrai(`les trois termes diagonaux : $R=${[1, 2, 3].map((i) => nb(L(e).K.ric(i, i))).join('+').replaceAll('+-', '-')}=${nb(L(e).K.scal)}$`) },
      fin: { montre: 'total', constat: (e) => si(Math.abs(L(e).S.total - L(e).K.scal / 4) < 1e-9, `ici $\\frac R4=${nb(L(e).K.scal / 4, 3)}$`) },
      'x-commute': { montre: 'boucle', constat: (e) => (plat(e) ? vrai('ici l’espace est plat') : faux(moitie(e))) },
      'x-signe': { montre: 'ricci', constat: (e) => (Math.abs(L(e).K.scal) < 1e-9 ? vrai('ici $R=0$') : faux(`la somme vaut $${nb(-L(e).K.scal)}$, et $R=${nb(L(e).K.scal)}$`)) },
    },
  },
  Figure,
  hasard: (r, e) => {
    if (plat(e)) return { ...e, t: 1.4 * r() };
    const v = () => (e.a > 0 ? 0.3 + r() : -1.5 + 2.2 * r());
    return { a: e.a > 0 ? 0.7 + 0.7 * r() : -1.6 + 0.7 * r(), b: v(), c: v(), t: 0.2 + 0.7 * r() };
  },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Courbure du plan $(f_1,f_2)$" value={etat.a} min={-1.6} max={1.6} step={0.05} onChange={(a) => change({ ...etat, a })} />
      <Regle label="Courbure du plan $(f_1,f_3)$" value={etat.b} min={-1.6} max={1.6} step={0.05} onChange={(b) => change({ ...etat, b })} />
      <Regle label="Courbure du plan $(f_2,f_3)$" value={etat.c} min={-1.6} max={1.6} step={0.05} onChange={(c) => change({ ...etat, c })} />
      <Regle label="Pencher le repère $(e_i)$" value={etat.t} min={0} max={1.5} step={0.05} onChange={(t) => change({ ...etat, t })} />
    </>
  ),
});
