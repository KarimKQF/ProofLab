/**
 * Projection sur un convexe fermé, dans le plan. On déplace x ; K peut perdre la convexité, son
 * bord ou tous ses points. Une suite minimisante de K est calculée pour chaque situation.
 */
import { Circle, Dot, DraggablePoint, Label, Plot, Poly, Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, dansPolygone, dist, lerp, milieu, nb, norm, prochePolygone, sub, type P2 } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Forme = 'convexe' | 'creux' | 'ouvert' | 'vide';
interface Etat {
  forme: Forme;
  x: P2;
  /** Rang affiché de la suite minimisante. */
  n: number;
}

const POLY: P2[] = [[-2.3, -1.2], [-0.2, -1.6], [0.5, -0.2], [-0.2, 1.3], [-2, 1.1]];
/** Chevron : deux triangles qui partagent l'arête [B, D]. */
const A: P2 = [1.6, 1.75];
const B: P2 = [-2.3, 0];
const D: P2 = [-0.7, 0];
const Cc: P2 = [1.6, -1.75];
const HAUT: P2[] = [A, B, D];
const BAS: P2[] = [Cc, B, D];
const centre = (t: P2[]): P2 => [(t[0]![0] + t[1]![0] + t[2]![0]) / 3, (t[0]![1] + t[1]![1] + t[2]![1]) / 3];
const NMAX = 24;

export function analyser({ forme, x }: Etat) {
  if (forme === 'vide') return { d: Infinity, minimiseurs: [] as P2[], limites: [] as P2[], suite: [] as P2[], dansK: () => false };
  const pieces = forme === 'creux' ? [HAUT, BAS] : [POLY];
  const proches = pieces.map((t) => prochePolygone(x, t));
  const d = Math.min(...proches.map((p) => dist(x, p)));
  // À deux centièmes près, les deux branches du chevron sont à la même distance de x.
  const retenus = proches.map((p, i) => ({ p, i })).filter(({ p }) => dist(x, p) - d < 0.02);
  const distincts = retenus.filter(({ p }, k) => retenus.findIndex((r) => dist(r.p, p) < 1e-6) === k);
  const limites = distincts.map((r) => r.p);
  const suite: P2[] = Array.from({ length: NMAX }, (_, k) => {
    const n = k + 1;
    const { p, i } = distincts[k % distincts.length]!;
    const vers: P2 = forme === 'creux' ? centre(pieces[i]!) : k % 2 ? [-0.7, 0.9] : [-0.9, -1];
    return lerp(p, vers, 0.8 / n);
  });
  const interieur = dansPolygone(x, POLY) && dist(x, prochePolygoneBord(x)) > 1e-6;
  const dansK = (y: P2): boolean => (forme === 'creux' ? pieces.some((t) => dansPolygone(y, t, 1e-7)) : dansPolygone(y, POLY, 1e-7) && (forme !== 'ouvert' || dist(y, prochePolygoneBord(y)) > 1e-6));
  return { d, limites, minimiseurs: forme === 'ouvert' && !interieur ? [] : limites, suite, dansK };
}
/** Point du bord du polygone le plus proche. */
function prochePolygoneBord(y: P2): P2 {
  let best = POLY[0]!;
  for (let i = 0; i < POLY.length; i++) {
    const a = POLY[i]!;
    const b = POLY[(i + 1) % POLY.length]!;
    const ab = sub(b, a);
    const t = Math.min(1, Math.max(0, ((y[0] - a[0]) * ab[0] + (y[1] - a[1]) * ab[1]) / (ab[0] ** 2 + ab[1] ** 2)));
    const q = add(a, ab, t);
    if (dist(y, q) < dist(y, best)) best = q;
  }
  return best;
}

/** Plus petit écart entre x et les milieux de la suite, comparé à d. */
function milieux(e: Etat) {
  const a = analyser(e);
  let pire = Infinity;
  let tousDansK = true;
  for (let i = 0; i < a.suite.length; i++)
    for (let j = 0; j < i; j++) {
      const m = milieu(a.suite[i]!, a.suite[j]!);
      pire = Math.min(pire, dist(e.x, m) - a.d);
      tousDansK &&= a.dansK(m);
    }
  return { pire, tousDansK };
}
const paires = (e: Etat) => {
  const { suite } = analyser(e);
  const p = suite[e.n - 1];
  const q = suite[e.n % NMAX];
  return p && q ? { p, q, m: milieu(p, q) } : null;
};
const RIEN = 'aucun point dans $K$';

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { forme, x, n } = etat;
  const a = analyser(etat);
  const paire = paires(etat);
  const dehors = !a.dansK(x);
  const contour = forme === 'creux' ? [A, B, Cc, D] : POLY;
  const couleurM = paire && !a.dansK(paire.m) ? FAUX : REPERE;
  return (
    <Plot xDomain={[-2.8, 3.4]} yDomain={[-2.2, 2.2]} width={520} height={372} padding={6} grid={false} ariaLabel={`Ensemble K et point x ; distance ${a.d.toFixed(2)} ; ${a.minimiseurs.length} point(s) réalisent la distance.`}>
      {forme !== 'vide' && (
        <Partie montre={montre} cles="K milieu limite suite existence unicite d">
          <Poly points={contour} fill={OBJET} stroke={OBJET} width={forme === 'ouvert' ? 1.6 : 2.2} opacity={0.2} dash={forme === 'ouvert' ? '5 5' : undefined} />
          <Label x={forme === 'creux' ? -1.6 : -1.75} y={forme === 'creux' ? -0.12 : -0.25} text="K" color={OBJET} size={18} />
        </Partie>
      )}
      {forme === 'vide' && <Label x={-1.3} y={0} text="K est vide" color="var(--text-2)" size={15} />}
      {dehors && Number.isFinite(a.d) && (
        <Partie montre={montre} cles="d existence unicite milieu">
          <Circle c={x} r={a.d} color={AIDE} dash="5 5" width={1.5} />
          {a.limites.map((p, i) => <Segment key={i} a={x} b={p} color={AIDE} width={1.6} />)}
          {a.limites[0] && <Label x={(x[0] + a.limites[0][0]) / 2} y={(x[1] + a.limites[0][1]) / 2} text="d" color={AIDE} dy={-6} size={15} />}
        </Partie>
      )}
      <Partie montre={montre} cles="suite para milieu limite">
        {a.suite.slice(0, n + 1).map((p, i) => <Dot key={i} x={p[0]} y={p[1]} r={i >= n - 1 ? 4.6 : 2.6} color={RESULTAT} />)}
      </Partie>
      {paire && net(montre, 'para', 'milieu') && montre.size > 0 && (
        <g>
          {montre.has('para') && [paire.p, paire.q].map((p, i) => <Segment key={i} a={x} b={p} color={RESULTAT} width={1.2} dash="4 4" />)}
          <Segment a={paire.p} b={paire.q} color={RESULTAT} width={1.6} />
          <Segment a={x} b={paire.m} color={couleurM} width={1.6} />
          <Dot x={paire.m[0]} y={paire.m[1]} r={5} color={couleurM} />
        </g>
      )}
      {a.limites.map((p, i) => {
        const v = sub(x, p);
        // Entre le bord de K et le segment [x, p] : la seule place libre autour du point.
        const [k, s] = [0.25 / (norm(v) || 1), i ? -1 : 1];
        const couleur = a.dansK(p) ? RESULTAT : FAUX;
        return (
          <g key={i} opacity={montre.size === 0 || montre.has('limite') || montre.has('existence') || montre.has('unicite') ? 1 : 0.5}>
            <Circle c={p} r={0.12} color={couleur} width={2.4} />
            <Label x={p[0] + k * (v[0] - s * v[1])} y={p[1] + k * (v[1] + s * v[0])} text={i ? 'q' : 'p'} color={couleur} anchor="middle" dy={5} size={17} halo />
          </g>
        );
      })}
      <DraggablePoint x={x[0]} y={x[1]} onChange={(u, v) => change({ ...etat, x: [u, Math.abs(v) < 0.05 ? 0 : v] })} bounds={[-2.6, 3.2, -2, 2]} name="Point x" label="x" />
    </Plot>
  );
}

export default definir<Etat>({
  titre: 'le point le plus proche',
  portee: 'La figure est dans le plan, où tout sous-espace est complet : elle ne montre pas ce qui se passe en dimension infinie.',
  situations: [
    { id: 'convexe', nom: 'Convexe et fermé', etat: { forme: 'convexe', x: [2.4, 0.9], n: 4 }, voir: 'Un seul point de $K$ réalise la distance, où que soit $x$.' },
    { id: 'creux', nom: 'Sans convexité', etat: { forme: 'creux', x: [1.5, 0], n: 4 }, voir: 'Deux points de $K$ sont à la même distance de $x$. Leur milieu sort de $K$ et passe plus près de $x$ : la suite saute de l’un à l’autre.' },
    { id: 'ouvert', nom: 'Sans le bord', etat: { forme: 'ouvert', x: [2.4, 0.9], n: 4 }, voir: 'La suite s’approche d’un point du bord, qui n’appartient pas à $K$ : la distance $d$ n’est atteinte nulle part.' },
    { id: 'vide', nom: '$K$ vide', etat: { forme: 'vide', x: [1.4, 0.4], n: 4 }, voir: 'Sans aucun point dans $K$, il n’y a ni distance, ni suite, ni projeté.' },
  ],
  lectures: {
    'demonstration:projection': {
      'h-hilbert': { constat: () => vrai('le plan est complet'), horsFigure: 'Le plan est complet : cette figure ne peut pas montrer un espace à trous. Il faut une dimension infinie.' },
      'h-nonvide': { montre: 'K', constat: (e) => si(e.forme !== 'vide') },
      'h-ferme': { montre: 'K limite', constat: (e) => si(e.forme !== 'ouvert', 'le bord est dans $K$', 'le bord n’est pas dans $K$') },
      'h-convexe': { montre: 'K milieu', constat: (e) => si(e.forme !== 'creux', undefined, 'un segment entre deux points de $K$ en sort') },
      'd-d': { montre: 'd', constat: (e) => vrai(`$d=${nb(analyser(e).d)}$`), voir: 'Le cercle de centre $x$ et de rayon $d$ touche $K$ sans y entrer.' },
      's-mini': {
        montre: 'suite d',
        constat: (e) => {
          const p = paires(e);
          return p ? vrai(`$\\|x-p_{${e.n}}\\|=${nb(dist(e.x, p.p))}$, et $d=${nb(analyser(e).d)}$`) : faux(RIEN);
        },
        voir: 'Avance le rang $n$ : les points se rapprochent du cercle de rayon $d$.',
      },
      's-milieu': {
        montre: 'milieu K d',
        constat: (e) => {
          const p = paires(e);
          if (!p) return faux(RIEN);
          const { pire, tousDansK } = milieux(e);
          const ok = tousDansK && pire > -1e-9;
          return si(ok, `$\\|x-m\\|=${nb(dist(e.x, p.m))}\\ge d=${nb(analyser(e).d)}$`, `le milieu sort de $K$ : $\\|x-m\\|=${nb(dist(e.x, p.m))}<d=${nb(analyser(e).d)}$`);
        },
        voir: 'Le milieu $m$ de deux points de la suite : tant qu’il reste dans $K$, il ne peut pas être plus près de $x$ que $d$.',
      },
      's-para': {
        montre: 'para',
        constat: (e) => {
          const p = paires(e);
          if (!p) return faux(RIEN);
          const g = dist(p.p, p.q) ** 2;
          const dr = 2 * dist(e.x, p.p) ** 2 + 2 * dist(e.x, p.q) ** 2 - 4 * dist(e.x, p.m) ** 2;
          return si(Math.abs(g - dr) < 1e-6, `$${nb(g, 3)}=${nb(dr, 3)}$`);
        },
        voir: 'Une identité du produit scalaire : elle reste vraie dans toutes les situations.',
      },
      's-cauchy': {
        montre: 'suite',
        constat: (e) => {
          const { suite, limites } = analyser(e);
          if (!suite.length) return faux(RIEN);
          let ecart = 0;
          for (let i = 11; i < NMAX; i++) for (let j = 11; j < i; j++) ecart = Math.max(ecart, dist(suite[i]!, suite[j]!));
          return si(limites.length === 1, `après le rang $12$, deux termes sont à moins de $${nb(ecart)}$`, `même après le rang $12$, deux termes sont encore à $${nb(ecart)}$`);
        },
        voir: 'Les points doivent se serrer les uns contre les autres, pas seulement rester près du cercle.',
      },
      's-cv': { montre: 'suite limite', constat: (e) => si(analyser(e).limites.length === 1, undefined, 'deux points d’accumulation') },
      's-pK': {
        montre: 'limite K',
        constat: (e) => {
          const a = analyser(e);
          return si(a.limites.length === 1 && a.dansK(a.limites[0]!), undefined, a.limites.length === 1 ? 'la limite $p$ est sur le bord, hors de $K$' : 'la suite n’a pas de limite');
        },
        voir: 'La limite peut tomber sur le bord : il faut que le bord soit dans $K$.',
      },
      's-dist': {
        montre: 'limite d',
        constat: (e) => {
          const a = analyser(e);
          return a.limites.length === 1 ? vrai(`$\\|x-p\\|=${nb(dist(e.x, a.limites[0]!))}=d$`) : faux('la suite n’a pas de limite');
        },
      },
      existence: { montre: 'existence', constat: (e) => si(analyser(e).minimiseurs.length > 0, undefined, 'aucun point de $K$ ne réalise $d$') },
      'u-soit': { montre: 'unicite', constat: (e) => si(analyser(e).minimiseurs.length > 0, undefined, 'il n’y a pas de tel point') },
      'u-para': {
        montre: 'unicite',
        constat: (e) => {
          const m = analyser(e).minimiseurs;
          if (!m.length) return vrai('rien à comparer');
          const ecart = m.length > 1 ? dist(m[0]!, m[1]!) ** 2 : 0;
          return si(ecart < 1e-9, '$\\|p-q\\|^2=0$', `$\\|p-q\\|^2=${nb(ecart)}>0$ : le milieu n’est plus dans $K$`);
        },
      },
      unicite: { montre: 'unicite', constat: (e) => si(analyser(e).minimiseurs.length <= 1, undefined, 'deux points réalisent $d$') },
      fin: {
        montre: 'existence unicite',
        constat: (e) => {
          const k = analyser(e).minimiseurs.length;
          return si(k === 1, 'exactement un point', k ? 'deux points réalisent $d$' : 'aucun point ne réalise $d$');
        },
      },
      'x-sous-suite': { montre: 'suite', horsFigure: 'Dans le plan, une suite bornée a toujours une sous-suite convergente. En dimension infinie, non : les vecteurs $e_1,e_2,e_3,\\dots$ restent à distance $\\sqrt2$ les uns des autres.' },
      'x-milieu': {
        montre: 'milieu d',
        constat: (e) => {
          const p = paires(e);
          return p ? si(dist(e.x, p.m) <= analyser(e).d + 1e-9, undefined, `$\\|x-m\\|=${nb(dist(e.x, p.m))}>d=${nb(analyser(e).d)}$`) : faux(RIEN);
        },
      },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, x: e.forme === 'creux' ? [0.2 + 2 * r(), 0] : [1.1 + 1.9 * r(), -1.7 + 3.4 * r()], n: 2 + Math.floor(12 * r()) }),
  Reglages: ({ etat, change }) => <Regle label="Rang de la suite" value={etat.n} min={1} max={NMAX - 1} onChange={(n) => change({ ...etat, n })} format={(v) => `n = ${v}`} />,
});
