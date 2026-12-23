/**
 * Borne uniforme : F_m est la partie de l'espace où toutes les formes T_i restent sous m. Dans le
 * plan, c'est un polygone. La preuve cherche une boule dans un des F_m ; quand l'espace n'est pas
 * complet, ou que la borne ponctuelle manque, F_m s'aplatit et n'en contient aucune.
 */
import { Circle, DraggablePoint, Label, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, dot, mul, nb, norm } from '../geometrie';
import { Nom, Pile } from '../communs';
import { AIDE, Constat, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'complet' | 'incomplet' | 'ponctuel';
interface Etat { cas: Cas; m: number; n: number; a: P2; r: number }
/** Formes de la première situation : T_i x = ⟨c_i, x⟩. */
const FORMES: P2[] = [[1.25, 0.2], [0.5, 1.05], [-0.75, 0.95], [1.05, -0.65], [0.1, -0.8]];
const sup = Math.max(...FORMES.map(norm));
/** Formes affichées : pour les deux autres cas, celles d'indices 1 à n dans le plan regardé. */
const formes = (e: Etat): P2[] => (e.cas === 'complet' ? FORMES : e.cas === 'incomplet' ? [[1, 0], [0, e.n]] : [[e.n, 0]]);
const B = 3.4;
/** Polygone {x : |⟨c_i, x⟩| ≤ m} dans la fenêtre, par découpes successives. */
function polygone(e: Etat): P2[] {
  let p: P2[] = [[-B, -B], [B, -B], [B, B], [-B, B]];
  const coupe = (c: P2) => {
    const out: P2[] = [];
    p.forEach((x, i) => {
      const y = p[(i + 1) % p.length]!;
      const fx = dot(c, x) - e.m;
      const fy = dot(c, y) - e.m;
      if (fx <= 0) out.push(x);
      if (fx * fy < 0) out.push(add(x, [y[0] - x[0], y[1] - x[1]], fx / (fx - fy)));
    });
    p = out;
  };
  for (const c of formes(e)) { coupe(c); coupe([-c[0], -c[1]]); }
  return p;
}
/** Rayon de la plus grande boule de centre a contenue dans F_m (négatif si a est dehors). */
const place = (e: Etat) => Math.min(...formes(e).map((c) => (e.m - Math.abs(dot(c, e.a))) / norm(c)));

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { cas, m, n, a, r } = etat;
  const p = polygone(etat);
  const ok = place(etat) >= r - 1e-9;
  const c = cas === 'complet';
  const z = mul(a, -r / Math.max(norm(a), 1e-6));
  return (
    <Pile>
      <Graphe x={[-3.4, 3.4]} y={[-2, 2.12]} hauteur={375} label={`Ensemble F_m pour m = ${m.toFixed(1)}.`}>
        <Partie montre={montre} cles="bandes">{formes(etat).map((q, i) => { const u: P2 = [-q[1] / norm(q), q[0] / norm(q)]; const o = mul(q, m / dot(q, q)); return [1, -1].map((s) => <Segment key={`${i}${s}`} a={add(mul(o, s), u, 6)} b={add(mul(o, s), u, -6)} color="var(--line-strong)" width={1.1} dash="5 5" />); })}</Partie>
        <Partie montre={montre} cles="fm"><Poly points={p} fill={c ? AIDE : FAUX} stroke={c ? AIDE : FAUX} opacity={0.24} width={2} /></Partie>
        <Partie montre={montre} cles="boule"><Circle c={a} r={r} color={ok ? RESULTAT : FAUX} width={2.2} dash={ok ? undefined : '5 4'} /></Partie>
        <Partie montre={montre} cles="recentre"><Circle c={[0, 0]} r={r} color={REPERE} width={1.6} dash="4 4" />{montre.has('z') && <><Segment a={[0, 0]} b={z} color={REPERE} width={2.4} arrow /><Segment a={a} b={add(a, z)} color={RESULTAT} width={2.4} arrow /><Label x={z[0]} y={z[1]} text="z" dx={-16} dy={6} color={REPERE} size={17} halo /></>}</Partie>
        <Nom montre={montre} cle="fm" x={-3.4} y={2.12} dx={6} dy={18} text={`Fₘ, pour m = ${m.toFixed(1).replace('.', ',')}`} color={c ? AIDE : FAUX} size={15} />
        {cas === 'incomplet' && <><Nom montre={montre} cle="fm bandes" x={3.36} y={0} dy={-7} anchor="end" text="e₁" color="var(--text-2)" /><Nom montre={montre} cle="fm bandes" x={0} y={2.05} dx={8} dy={12} text={`eₙ, n = ${n}`} color="var(--text-2)" /></>}
        <DraggablePoint x={a[0]} y={a[1]} onChange={(x, y) => change({ ...etat, a: [x, y] })} bounds={[-2.6, 2.6, -1.6, 1.6]} name="Centre a de la boule" color={OBJET} label="a" />
      </Graphe>
      <Constat>{ok ? 'La boule tient dans $F_m$.' : c ? 'La boule dépasse de $F_m$ : rétrécis-la, déplace-la, ou augmente $m$.' : 'La boule ne tient pas : $F_m$ est trop mince.'}</Constat>
    </Pile>
  );
}

const C = (e: Etat) => e.cas === 'complet';
const MINCE = (e: Etat) => (e.cas === 'incomplet' ? `dans la direction $e_n$, $F_m$ n’a que l’épaisseur $\\frac{2m}n=${nb((2 * e.m) / e.n)}$, et $n$ est quelconque` : `$F_m$ est contenu dans la bande $|x_1|\\le\\frac mn$ pour tout $n$ : il est réduit à une droite`);
const NON = (e: Etat) => (e.cas === 'incomplet' ? '$\\|T_n\\|=n$, avec $T_nx=nx_n$' : '$\\|T_n\\|=n$, avec $T_nx=nx_1$');
export default definir<Etat>({
  titre: 'une boule dans une intersection de bandes',
  portee: 'Le plan montre deux directions de l’espace. Dans le plan entier, l’argument de Baire est inutile ; c’est en dimension infinie qu’il est le seul à fournir la boule.',
  situations: [
    { id: 'complet', nom: 'Toutes les hypothèses', etat: { cas: 'complet', m: 1.6, n: 1, a: [0.55, 0.35], r: 0.45 }, voir: 'Chaque forme coupe le plan en une bande ; $F_m$ est leur intersection. Une boule de rayon $r$ tient dedans : c’est elle qui donne la borne $\\frac{2m}r$.' },
    { id: 'incomplet', nom: '$X$ incomplet', etat: { cas: 'incomplet', m: 1.6, n: 6, a: [0.55, 0], r: 0.45 }, voir: 'Sur $c_{00}$, avec $T_nx=nx_n$ : chaque point est dans un $F_m$, mais $F_m$ s’amincit dans les directions $e_n$. Aucune boule n’y tient.' },
    { id: 'ponctuel', nom: 'Sans borne en chaque point', etat: { cas: 'ponctuel', m: 1.6, n: 6, a: [0.55, 0], r: 0.45 }, voir: 'Avec $T_nx=nx_1$, les $T_nx$ explosent dès que $x_1\\ne0$ : tous les $F_m$ sont sur la même droite, et ne recouvrent pas l’espace.' },
  ],
  lectures: {
    'banach-steinhaus.difficile:variante': {
      'h-banach': { montre: 'fm', constat: (e) => si(e.cas !== 'incomplet', undefined, '$c_{00}$, muni de $\\|\\cdot\\|_\\infty$, n’est pas complet') },
      'h-Y': { constat: () => vrai('ici $Y=\\mathbb R$') },
      'h-Ti': { montre: 'bandes', constat: () => vrai(), horsFigure: 'Une forme linéaire non continue sur un espace de Banach se construit à l’aide d’une base algébrique : aucune formule ne la donne, on ne peut pas la dessiner.' },
      'h-ponct': { montre: 'fm', constat: (e) => si(e.cas !== 'ponctuel', e.cas === 'incomplet' ? 'une suite de $c_{00}$ n’a qu’un nombre fini de termes non nuls' : undefined, '$|T_nx|=n|x_1|\\to+\\infty$ dès que $x_1\\ne0$') },
      'd-Fm': { montre: 'fm bandes', constat: () => vrai(), voir: 'Règle $m$ : le polygone est proportionnel à $m$.' },
      'd-z': { montre: 'recentre z', constat: () => vrai() },
      'd-x': { montre: 'recentre', constat: () => vrai() },
      'f-ferme': { montre: 'fm', constat: () => vrai('une intersection de bandes fermées') },
      'f-recouvre': { montre: 'fm', constat: (e) => si(e.cas !== 'ponctuel', C(e) ? `le point $a$ est dans $F_m$ dès que $m\\ge${nb(Math.max(...FORMES.map((c) => Math.abs(dot(c, e.a)))))}$` : undefined, 'un point avec $x_1\\ne0$ n’est dans aucun $F_m$') },
      baire: { montre: 'fm boule', constat: (e) => si(C(e), place(e) >= e.r ? `ici $r=${nb(e.r)}$ convient` : 'la boule affichée est mal placée, mais une plus petite convient', MINCE(e)), voir: 'Déplace $a$ et règle $r$ : la boule tient-elle dans $F_m$ ?' },
      'l-borne': { montre: 'boule recentre z', constat: (e) => si(C(e), `au plus $${nb(sup * e.r)}$ sur la boule de rayon $r$ ; la borne donne $2m=${nb(2 * e.m)}$`, 'il n’y a pas de boule de départ') },
      'h-homog': { montre: 'recentre', constat: (e) => si(C(e), undefined, NON(e)) },
      unif: { montre: 'recentre bandes', constat: (e) => si(C(e), place(e) >= e.r ? `$${nb(sup)}\\le${nb((2 * e.m) / e.r)}$` : `$\\max_i\\|T_i\\|=${nb(sup)}$`, NON(e)) },
      fin: { montre: 'bandes', constat: (e) => si(C(e), `$\\max_i\\|T_i\\|=${nb(sup)}$`, NON(e)) },
      'x-Fm-ouvert': { montre: 'fm', constat: () => faux('$F_m$ contient ses bords, et un point du bord n’a pas de disque autour de lui dans $F_m$') },
      'x-tous-int': { montre: 'fm', constat: (e) => faux(C(e) ? '$F_0$ est réduit à un point' : MINCE(e)) },
      'x-Ta': { montre: 'recentre z boule', constat: (e) => {
        if (!C(e)) return null;
        const k = Math.max(norm(e.a), 1e-6);
        const c = FORMES.reduce((x, y) => (Math.abs(dot(y, e.a)) > Math.abs(dot(x, e.a)) ? y : x));
        const g = (e.r / k) * Math.abs(dot(c, e.a));
        const d = Math.abs(1 - e.r / k) * Math.abs(dot(c, e.a));
        return si(g <= d, 'vrai pour ce $z$ ; rapproche $a$ de $0$', `pour le $z$ dessiné : $${nb(g)}>${nb(d)}$`);
      }, voir: 'En ajoutant $a$, on peut se rapprocher de $0$ : $T_i(a+z)$ peut être plus petit que $T_iz$.' },
    },
  },
  Figure,
  hasard: (q, e) => ({ ...e, m: 1.2 + 1.2 * q(), n: e.cas === 'complet' ? 1 : 3 + Math.floor(15 * q()), a: [-0.6 + 1.2 * q(), e.cas === 'complet' ? -0.5 + q() : 0], r: 0.35 + 0.3 * q() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$m$" value={etat.m} min={0} max={3} step={0.1} onChange={(m) => change({ ...etat, m })} />
      <Regle label="Rayon $r$" value={etat.r} min={0.1} max={1.2} step={0.05} onChange={(r) => change({ ...etat, r })} />
      {etat.cas !== 'complet' && <Regle label="Indice $n$" value={etat.n} min={1} max={30} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />}
    </>
  ),
});
