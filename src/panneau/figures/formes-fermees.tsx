/**
 * D'une forme fermée à son opérateur : Tf est le vecteur de V qui représente v ↦ ⟨f, v⟩ pour le
 * produit scalaire de la forme. En image, c'est le point où l'ellipse de la forme touche la droite
 * orthogonale à f. En dessous, les mêmes nombres direction par direction.
 */
import { Curve, DraggablePoint, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, dot, mul, nb, norm } from '../geometrie';
import { Barres, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, REPERE, RESULTAT } from '../outils';

type Cas = 'fermee' | 'etroit' | 'ouverte' | 'bornee';
interface Etat { cas: Cas; f: P2 }
const N = 14;
const KS = Array.from({ length: N }, (_, i) => i + 1);
/** Poids de (·,·)_a dans la direction k : 1 + k², ou 2 quand a est le produit scalaire de H. */
const poids = (e: Etat, k: number) => (e.cas === 'bornee' ? 2 : 1 + k * k);
const F = (e: Etat, k: number) => (k === 1 ? e.f[0] : k === 2 ? e.f[1] : 0.95 / k);
const T = (e: Etat, k: number) => (e.cas === 'etroit' && k > 1 ? 0 : F(e, k) / poids(e, k));
const Tf = (e: Etat): P2 => [T(e, 1), T(e, 2)];
const normA = (e: Etat, v: P2) => Math.sqrt(poids(e, 1) * v[0] ** 2 + (e.cas === 'etroit' ? 0 : poids(e, 2) * v[1] ** 2));

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { f, cas } = etat;
  const p = Tf(etat);
  const r = normA(etat, p);
  const etroit = cas === 'etroit';
  const n = Math.max(1e-6, norm(f));
  const o = mul(f, (r * r) / (n * n));
  const t: P2 = [-f[1] / n, f[0] / n];
  const mal = etroit || cas === 'ouverte';
  const G = [[1, 'k = 1'], [5, '5'], [10, '10'], [14, '14']] as const;
  const mx = Math.max(0.6, ...KS.map((k) => F(etat, k)));
  return (
    <Pile>
      <Graphe x={[-2.05, 2.75]} y={[-1.05, 1.62]} hauteur={345} titre="dans les deux premières directions" label="Ellipse de la forme, vecteur f et son représentant.">
        {etroit && <Partie montre={montre} cles="V"><Segment a={[-2.05, 0]} b={[2.75, 0]} color={FAUX} width={4} /><Nom montre={montre} cle="V" x={2.7} y={0} dy={-10} anchor="end" text="D(a)" color={FAUX} size={16} /></Partie>}
        <Partie montre={montre} cles="ellipse">{etroit ? <Segment a={[-r / Math.SQRT2, 0]} b={[r / Math.SQRT2, 0]} color={AIDE} width={7} /> : <Curve points={Array.from({ length: 97 }, (_, i): P2 => [(r / Math.sqrt(poids(etat, 1))) * Math.cos((i * Math.PI) / 48), (r / Math.sqrt(poids(etat, 2))) * Math.sin((i * Math.PI) / 48)])} color={AIDE} width={2.4} />}</Partie>
        <Partie montre={montre} cles="droite"><Segment a={add(o, t, 5)} b={add(o, t, -5)} color={REPERE} width={1.8} dash="6 4" /></Partie>
        <Partie montre={montre} cles="f"><Segment a={[0, 0]} b={f} color={RESULTAT} width={2.8} arrow /></Partie>
        <Partie montre={montre} cles="Tf"><Segment a={[0, 0]} b={p} color={mal ? FAUX : OBJET} width={3.2} arrow /><Nom montre={montre} cle="Tf" x={p[0]} y={p[1]} dx={-4} dy={25} anchor="middle" text="Tf" color={mal ? FAUX : OBJET} size={18} /></Partie>
        <DraggablePoint x={f[0]} y={f[1]} onChange={(x, y) => change({ ...etat, f: [x, y] })} bounds={[-1.8, 2.4, -0.9, 1.4]} name="Vecteur f" color={RESULTAT} label="f" />
      </Graphe>
      <Graphe x={[0.3, N + 0.7]} y={[Math.min(-0.22, f[0], f[1]) * 1.1, mx * 1.6]} hauteur={160} titre={etroit ? 'fₖ et (Tf)ₖ : seule la première direction reste' : 'fₖ et (Tf)ₖ, direction par direction'} gradue={G} label="Coordonnées de f et de Tf.">
        <Partie montre={montre} cles="f"><Barres v={KS.map((k) => F(etat, k))} color={RESULTAT} opacity={0.32} largeur={0.86} /></Partie>
        <Partie montre={montre} cles="Tf suite"><Barres v={KS.map((k) => T(etat, k))} color={mal ? FAUX : OBJET} largeur={0.5} /></Partie>
        {cas === 'ouverte' && <Nom montre={montre} cle="Tf suite" x={N + 0.7} y={0.35} dx={-6} anchor="end" text="… et cela ne s’arrête jamais" color={FAUX} size={15} />}
      </Graphe>
    </Pile>
  );
}

const FUITE = 'la seule suite possible a une infinité de coordonnées non nulles : elle n’est pas dans $D(a)=c_{00}$';
const PLAT = '$T(0,1)=0$ : la direction verticale est perdue';
/** Ligne qui demande que T existe ; le cas du domaine trop étroit se précise à part. */
const T_ = (e: Etat, ok?: string, etroit: string | null = null) => (e.cas === 'ouverte' ? faux(FUITE) : e.cas === 'etroit' && etroit ? faux(etroit) : vrai(ok));
export default definir<Etat>({
  titre: 'où l’ellipse touche la droite',
  portee: 'Ici $a(u,v)=\\sum_kk^2u_kv_k$ dans $\\ell^2$ : le plan montre les deux premières directions, les barres les quatorze premières.',
  situations: [
    { id: 'fermee', nom: 'Toutes les hypothèses', etat: { cas: 'fermee', f: [1.7, 1.15] }, voir: '$Tf$ est le point où l’ellipse de la forme touche la droite orthogonale à $f$. Les grandes directions sont écrasées : $T$ divise par $1+k^2$.' },
    { id: 'etroit', nom: '$D(a)$ non dense', etat: { cas: 'etroit', f: [1.2, 1.15] }, voir: '$D(a)$ est réduit à l’axe horizontal. La partie verticale de $f$ n’a aucun effet sur $Tf$ : $T$ n’est plus injectif, et $T^{-1}$ n’existe pas.' },
    { id: 'ouverte', nom: 'Forme non fermée', etat: { cas: 'ouverte', f: [1.7, 1.15] }, voir: 'Sur les suites nulles à partir d’un rang, l’équation n’a pas de solution : la seule candidate a une infinité de coordonnées.' },
    { id: 'bornee', nom: '$a(u,v)=\\langle u,v\\rangle$', etat: { cas: 'bornee', f: [1.7, 1.15] }, voir: 'Toutes les hypothèses sont vraies, et $T=\\frac12I$ : rien n’est écrasé dans les grandes directions, $T$ n’est pas compact.' },
  ],
  lectures: {
    'formes-fermees.intermediaire': {
      'h-sym': { constat: () => vrai() },
      'h-pos': { constat: () => vrai() },
      'h-dense': { montre: 'V', constat: (e) => si(e.cas !== 'etroit', undefined, '$D(a)$ est une droite') },
      'h-fermee': { montre: 'suite', constat: (e) => si(e.cas !== 'ouverte', undefined, '$c_{00}$ n’est pas complet pour $\\|\\cdot\\|_a$') },
      'd-V': { montre: 'ellipse', constat: () => vrai(), voir: 'L’ellipse est une sphère pour la norme de la forme.' },
      'd-f': { montre: 'f', constat: () => vrai() },
      'v-hilb': { montre: 'ellipse', constat: (e) => si(e.cas !== 'ouverte', undefined, '$c_{00}$ n’est pas complet pour $\\|\\cdot\\|_a$') },
      'b-coer': { montre: 'ellipse', constat: () => vrai() },
      'l-f': { montre: 'droite f', constat: () => vrai() },
      lm: { montre: 'Tf ellipse droite', constat: (e) => T_(e, `$Tf=(${nb(T(e, 1))}\\,;\\,${nb(T(e, 2))})$ dans ce plan`), voir: 'Déplace $f$ : l’ellipse et la droite restent tangentes en $Tf$.' },
      't-lin': { montre: 'Tf f', constat: (e) => T_(e) },
      't-borne': { montre: 'Tf f', constat: (e) => T_(e, `$${nb(norm(Tf(e)))}\\le${nb(normA(e, Tf(e)))}\\le${nb(norm(e.f))}$ dans ce plan`) },
      't-sym': { montre: 'Tf', constat: (e) => T_(e) },
      't-pos': { montre: 'Tf f', constat: (e) => T_(e, `$${nb(dot(Tf(e), e.f))}=${nb(normA(e, Tf(e)))}^2$`) },
      't-inj': { montre: 'Tf V', constat: (e) => T_(e, undefined, PLAT) },
      't-dense': { montre: 'Tf V suite', constat: (e) => T_(e, undefined, 'l’image de $T$ reste sur l’axe horizontal') },
      'a-def': { montre: 'Tf', constat: (e) => T_(e, undefined, '$T^{-1}$ n’existe pas') },
      'a-ident': { montre: 'suite', constat: (e) => T_(e, undefined, '$A$ n’est pas défini') },
      'a-pos': { constat: (e) => T_(e, undefined, '$A$ n’est pas défini') },
      'a-sa': { montre: 'suite', constat: (e) => T_(e, undefined, '$A$ n’est pas défini') },
      'a-inv': { montre: 'suite', constat: (e) => T_(e, undefined, '$T^{-1}$ n’existe pas') },
      fin: { montre: 'Tf ellipse suite', constat: (e) => T_(e, undefined, PLAT) },
      'x-inv-borne': { montre: 'suite', constat: (e) => (e.cas === 'fermee' ? faux('$T^{-1}e_k=(1+k^2)\\,e_k$ : aucune borne') : null) },
      'x-compact': { montre: 'suite', constat: (e) => (e.cas === 'bornee' ? faux('$T=\\frac12I$ : les $Te_k$ restent à distance $\\frac1{\\sqrt2}$ les uns des autres') : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, f: [0.6 + 1.6 * r(), (r() < 0.3 ? -0.7 : 1.2) * (0.4 + 0.6 * r())] }),
});
