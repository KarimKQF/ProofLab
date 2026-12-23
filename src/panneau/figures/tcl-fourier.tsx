/**
 * Théorème central limite par les fonctions caractéristiques. En haut, la loi exacte de Z_n
 * (convolution) devant la cloche ; en bas, la partie réelle de E[e^{iξZ_n}] devant e^{−ξ²/2}.
 */
import { Curve, Dot, Label, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { loiSomme } from '@/scenes/math';
import { definir, faux, si, vrai } from '../types';
import { alea, densite, memo, repartition } from '../alea';
import { nb } from '../geometrie';
import { AIDE, FAUX, Graphe, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Loi = 'asym' | 'piece' | 'de' | 'cauchy' | 'memes';
interface Etat { loi: Loi; n: number; xi: number }

const E6 = Math.sqrt(35 / 12);
/** Lois centrées réduites portées par a₀ + jh : probabilités, a₀, h. */
const RESEAU: Record<'asym' | 'piece' | 'de', { p: number[]; a: number; h: number }> = {
  asym: { p: [0.8, 0.2], a: -0.5, h: 2.5 },
  piece: { p: [0.5, 0.5], a: -1, h: 2 },
  de: { p: [1, 1, 1, 1, 1, 1].map((x) => x / 6), a: -2.5 / E6, h: 1 / E6 },
};
const atomes = (loi: Loi) => RESEAU[loi === 'de' || loi === 'asym' ? loi : 'piece'];
/** Loi de Z_n : (valeur, probabilité). Vide pour la loi de Cauchy, qui a une densité. */
const loiZ = memo((loi: Loi, n: number): P2[] => {
  if (loi === 'cauchy') return [];
  const { p, a, h } = atomes(loi);
  if (loi === 'memes') return p.map((q, j) => [Math.sqrt(n) * (a + j * h), q]);
  return loiSomme(p, n).map((q, j) => [(n * a + j * h) / Math.sqrt(n), q]);
});
type Cx = [number, number];
const phi = (loi: Loi, s: number): Cx => {
  if (loi === 'cauchy') return [Math.exp(-Math.abs(s)), 0];
  const { p, a, h } = atomes(loi);
  return p.reduce<Cx>(([x, y], q, j) => [x + q * Math.cos(s * (a + j * h)), y + q * Math.sin(s * (a + j * h))], [0, 0]);
};
const puissance = ([x, y]: Cx, n: number): Cx => {
  const r = Math.hypot(x, y) ** n;
  const t = n * Math.atan2(y, x);
  return [r * Math.cos(t), r * Math.sin(t)];
};
/** φ(ξ/√n)ⁿ, et la vraie valeur de E[e^{iξZ_n}]. */
const produit = (loi: Loi, n: number, xi: number): Cx => puissance(phi(loi, xi / Math.sqrt(n)), n);
const vraie = (loi: Loi, n: number, xi: number): Cx => {
  if (loi === 'cauchy') return produit(loi, n, xi);
  return loiZ(loi, n).reduce<Cx>(([x, y], [z, q]) => [x + q * Math.cos(xi * z), y + q * Math.sin(xi * z)], [0, 0]);
};
const XI = [0.5, 1, 1.5, 2, 2.5];
const ecartProduit = (e: Etat) => Math.max(...XI.map((x) => Math.hypot(vraie(e.loi, e.n, x)[0] - produit(e.loi, e.n, x)[0], vraie(e.loi, e.n, x)[1] - produit(e.loi, e.n, x)[1])));
/** Écart à e^{−ξ²/2}, pour n donné ; pour « mêmes », E[e^{iξZ_n}] = φ(√n ξ). */
const ecartFourier = (loi: Loi, n: number) =>
  Math.max(...XI.map((x) => {
    const [u, v] = loi === 'memes' ? phi(loi, Math.sqrt(n) * x) : produit(loi, n, x);
    return Math.hypot(u - Math.exp(-(x * x) / 2), v);
  }));
/** Plus grand écart entre la fonction de répartition de Z_n et celle de la cloche. */
const ecartLoi = memo((loi: Loi, n: number): number => {
  if (loi === 'cauchy') return Math.max(...Array.from({ length: 61 }, (_, i) => i / 10).map((x) => Math.abs(0.5 + Math.atan(x / Math.sqrt(n)) / Math.PI - repartition(x))));
  let F = 0;
  let m = 0;
  for (const [z, q] of loiZ(loi, n)) {
    m = Math.max(m, Math.abs(F - repartition(z)), Math.abs(F + q - repartition(z)));
    F += q;
  }
  return m;
});
const bonne = (l: Loi) => l !== 'cauchy' && l !== 'memes';
/** Une suite de tirages : Z_k le long d'une même expérience. */
const CHEMIN: P2[] = (() => {
  const r = alea(11);
  let s = 0;
  return Array.from({ length: 900 }, (_, k): P2 => {
    s += r() < 0.8 ? -0.5 : 2;
    return [k + 1, s / Math.sqrt(k + 1)];
  });
})();
const X: [number, number] = [-4.4, 4.4];

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { loi, n, xi } = etat;
  const { h } = atomes(loi);
  const large = loi === 'memes' ? 0.5 : h / Math.sqrt(n);
  const barres = loiZ(loi, n).map(([z, q]): P2 => [z, q / large]);
  const xs = Array.from({ length: 111 }, (_, i) => X[0] + (i / 110) * (X[1] - X[0]));
  const haut = Math.max(0.5, Math.min(1.15, 1.12 * Math.max(0, ...barres.map((b) => b[1]))));
  const ok = bonne(loi);
  const [u] = vraie(loi, n, xi);
  const but = Math.exp(-(xi * xi) / 2);
  return (
    <div className="space-y-1">
      <Graphe x={X} y={[-0.16 * haut, haut]} hauteur={178} titre={`loi de Zₙ, n = ${n}`} gradue={[[-3, '−3'], [0, '0'], [3, '3']]} label={`Loi de la somme réduite pour n = ${n}, devant la cloche.`}>
        <Partie montre={montre} cles="loi">
          {barres.filter(([z]) => Math.abs(z) < X[1]).map(([z, d]) => <Poly key={z} points={[[z - large / 2, 0], [z - large / 2, Math.min(d, haut)], [z + large / 2, Math.min(d, haut)], [z + large / 2, 0]]} fill={ok ? OBJET : FAUX} stroke={ok ? OBJET : FAUX} width={0.6} opacity={0.42} />)}
          {loi === 'cauchy' && <Curve points={xs.map((x): P2 => [x, Math.sqrt(n) / (Math.PI * (n + x * x))])} color={FAUX} width={2.4} />}
          {loi === 'memes' && Math.sqrt(n) >= X[1] && <Label x={X[1]} y={0.62 * haut} dx={-6} anchor="end" text={`valeurs ±√n = ±${Math.sqrt(n).toFixed(1).replace('.', ',')}, hors du cadre`} size={15} color={FAUX} halo />}
        </Partie>
        <Curve points={xs.map((x): P2 => [x, densite(x)])} color={RESULTAT} width={2.2} />
      </Graphe>
      {montre.has('trajectoire') ? (
        <Graphe x={[0, 900]} y={[-3, 3]} hauteur={150} titre="Zₖ le long d’une même suite de tirages" gradue={[[300, 'k = 300'], [600, '600'], [880, '900']]} label="Le long d’une suite de tirages, Zₖ continue d’osciller.">
          <Curve points={CHEMIN.filter(([k]) => k > 4)} color={FAUX} width={1.6} />
        </Graphe>
      ) : (
        <Graphe x={X} y={[-1.05, 1.6]} hauteur={176} titre="partie réelle de E[exp(iξZₙ)]" gradue={[[-3, 'ξ = −3'], [3, '3']]} label={`Fonction caractéristique en ξ = ${xi.toFixed(2)} : ${u.toFixed(2)}, contre ${but.toFixed(2)}.`}>
          <Partie montre={montre} cles="fourier">
            {loi === 'memes' && <Curve points={xs.map((x): P2 => [x, produit(loi, n, x)[0]])} color={AIDE} width={2} dash="6 5" />}
            <Curve points={xs.map((x): P2 => [x, vraie(loi, n, x)[0]])} color={ok ? OBJET : FAUX} width={2.6} />
          </Partie>
          <Curve points={xs.map((x): P2 => [x, Math.exp(-(x * x) / 2)])} color={RESULTAT} width={2} dash="3 4" />
          <Segment a={[xi, u]} b={[xi, but]} color={ok ? REPERE : FAUX} width={3} />
          <Dot x={xi} y={u} r={5} color={ok ? OBJET : FAUX} />
          <Dot x={xi} y={but} r={5} color={RESULTAT} />
          {net(montre, 'fourier') && loi === 'memes' && <Label x={X[0]} y={-0.8} dx={6} text="tirets sarcelle : φ(ξ/√n)ⁿ" size={14.5} color={AIDE} halo />}
        </Graphe>
      )}
    </div>
  );
}

const ecart = (e: Etat) => `écart entre les deux lois : $${nb(ecartLoi(e.loi, e.n), 3)}$ pour $n=${e.n}$, $${nb(ecartLoi(e.loi, 16 * e.n), 3)}$ pour $n=${16 * e.n}$`;
const deux = (e: Etat) => {
  const a = vraie(e.loi, e.n, e.xi)[0];
  const b = produit(e.loi, e.n, e.xi)[0];
  return `en $\\xi=${nb(e.xi)}$, parties réelles $${nb(a, 3)}$ à gauche et $${nb(b, 3)}$ à droite`;
};
const rapport = (loi: Loi) => (2 * (1 - phi(loi, 0.02)[0])) / 0.02 ** 2;

export default definir<Etat>({
  titre: 'la loi de la somme et sa fonction caractéristique',
  portee: 'Lois discrètes calculées exactement par convolution. La figure montre des lois pour $n$ fixé : la limite se devine, elle ne se voit pas.',
  situations: [
    { id: 'asym', nom: 'Tirages indépendants', etat: { loi: 'asym', n: 12, xi: 1.4 }, voir: 'Une loi très asymétrique : $-\\frac12$ quatre fois sur cinq, $2$ une fois sur cinq. Augmente $n$ : les bâtons rejoignent la cloche.' },
    { id: 'de', nom: 'Un dé', etat: { loi: 'de', n: 3, xi: 1.4 }, voir: 'Trois dés suffisent presque : la loi de départ compte peu.' },
    { id: 'cauchy', nom: 'Sans variance', etat: { loi: 'cauchy', n: 12, xi: 1.4 }, voir: 'Loi de Cauchy : pas d’espérance, pas de variance. En divisant par $\\sqrt n$, la loi s’étale au lieu de se fixer.' },
    { id: 'memes', nom: 'Sans indépendance', etat: { loi: 'memes', n: 12, xi: 1.4 }, voir: 'Toutes les variables sont égales à la première. Rien ne se compense : $Z_n=\\sqrt n\\,Y_1$ s’éloigne.' },
  ],
  lectures: {
    'theoreme-central-limite.intermediaire': {
      'h-iid': { montre: 'loi', constat: (e) => si(e.loi !== 'memes', `$${e.n}$ tirages séparés de la même loi`, 'même loi, mais toutes les variables sont égales') },
      'h-L2': { montre: 'loi', constat: (e) => si(e.loi !== 'cauchy', '$\\mathbb E[Y_1]=0$ et $\\operatorname{Var}(Y_1)=1$', 'la loi de Cauchy n’a ni espérance ni variance') },
      def: { montre: 'loi', constat: () => vrai() },
      prod: { montre: 'fourier', constat: (e) => si(ecartProduit(e) < 1e-9, deux(e), deux(e)), voir: 'En bas : la courbe de $\\mathbb E[e^{i\\xi Z_n}]$. Sans indépendance, elle quitte le produit en tirets.' },
      dl: { montre: 'fourier', constat: (e) => si(Math.abs(rapport(e.loi) - 1) < 0.02, `en $s=0{,}02$ : $\\frac{2(1-\\operatorname{Re}\\varphi(s))}{s^2}=${nb(rapport(e.loi), 3)}$`, `en $s=0{,}02$ : $\\frac{2(1-\\varphi(s))}{s^2}=${nb(rapport(e.loi), 0)}$ au lieu de $1$ : la courbe a un angle en $0$`) },
      lim: { montre: 'fourier', constat: (e) => si(ecartFourier(e.loi, 40000) < 0.02, `écart $${nb(ecartFourier(e.loi, e.n), 3)}$ pour $n=${e.n}$, $${nb(ecartFourier(e.loi, 100 * e.n), 3)}$ pour $n=${100 * e.n}$`, `écart encore $${nb(ecartFourier(e.loi, 40000), 2)}$ pour $n=40000$`) },
      fin: { montre: 'loi', constat: (e) => si(ecartLoi(e.loi, 400) < 0.05, ecart(e), `écart entre les deux lois : $${nb(ecartLoi(e.loi, e.n))}$ pour $n=${e.n}$, et $${nb(ecartLoi(e.loi, 400))}$ pour $n=400$`) },
      'x-exacte': { montre: 'loi', constat: (e) => faux(bonne(e.loi) ? `$Z_n$ ne prend qu’un nombre fini de valeurs ; écart $${nb(ecartLoi(e.loi, e.n), 3)}$, jamais nul` : ecart(e)) },
      'x-ps': { montre: 'trajectoire', constat: () => faux(`sur ce tirage, $Z_{100}=${nb(CHEMIN[99]![1])}$, $Z_{400}=${nb(CHEMIN[399]![1])}$ et $Z_{900}=${nb(CHEMIN[899]![1])}$`), voir: 'En bas, une seule suite de tirages : $Z_k$ ne se pose jamais. C’est la loi qui converge, pas la trajectoire.' },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 4 + Math.floor(r() * 36), xi: 0.4 + 2 * r() }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Nombre de tirages $n$" value={etat.n} min={1} max={60} step={1} format={(v) => String(v)} onChange={(n) => change({ ...etat, n })} />
      <Regle label="$\xi$" value={etat.xi} min={-3.5} max={3.5} step={0.05} onChange={(xi) => change({ ...etat, xi })} />
    </>
  ),
});
