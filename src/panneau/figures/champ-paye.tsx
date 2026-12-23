/**
 * Le champ X paie pour la courbure négative. Modèle exact : une boule de dimension 3 et de courbure
 * κ, de bord la sphère ronde de rayon 1 (donc λ = 1), un champ radial X, et la solution de Dψ = 0
 * issue du spineur propre du bord. La coupe est teintée par 𝓔 = R − 2|X|² + 2 div X.
 */
import { f2 } from '@/atlas-interactif/kit2d';
import { Arrow3, ParamSurface, Polyline3 } from '@/atlas-interactif/kit3d';
import { betaDuModele, budget, budgetMinimal, rayonDuDisque, sinusK } from '@/lecture/calculs';
import { memo } from '../alea';
import { Cascade, signe } from '../bord';
import { Pile } from '../communs';
import { nb, type V3 } from '../geometrie';
import { AIDE, Constat, FAUX, GRIS, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { gauss } from '../spineurs';
import { definir, faux, si, vrai } from '../types';

interface Etat { k: number; a: number }

const TOUR = 2 * Math.PI;
interface Mesures { grad: number; modifie: number; budget: number; courbure: number; derive: number; divergence: number }
/** Intégrales sur la boule, divisées par l'aire 4π du bord ; |ψ| = 1 au bord. */
const mesures = memo((k: number, a: number): Mesures => {
  const rho = rayonDuDisque(k);
  const cs = (r: number) => (Math.abs(k) < 1e-9 ? 1 : k > 0 ? Math.cos(Math.sqrt(k) * r) : Math.cosh(Math.sqrt(-k) * r));
  const o: Mesures = { grad: 0, modifie: 0, budget: 0, courbure: 0, derive: 0, divergence: 0 };
  for (const [u, p] of gauss(24)) {
    const r = u * rho;
    const s = sinusK(k, r);
    const c = cs(r);
    const q = ((1 + cs(rho)) / (1 + c)) ** 2;
    const dv = s * s * rho * p * q;
    // ∇_rψ = −w'ψ et ∇_eψ = −½ w' e·∂_r·ψ, avec w = ln(1 + cs).
    const w = (-k * s) / (1 + c);
    const X = a * s;
    o.grad += 1.5 * w * w * dv;
    o.modifie += ((X - w) ** 2 + 0.5 * w * w) * dv;
    o.courbure += 1.5 * k * dv;
    o.derive += -2 * X * w * dv;
    o.divergence += 3 * a * c * dv;
    o.budget += ((6 * k - 2 * X * X + 6 * a * c) / 4) * dv;
  }
  return o;
});
const M = (e: Etat) => mesures(e.k, e.a);
const eta = (e: Etat) => betaDuModele(e.k, e.a);
const mini = (e: Etat) => budgetMinimal(e.k, e.a);
const total = (e: Etat) => M(e).grad / 2 + M(e).modifie / 2 + M(e).budget;
const ok = (e: Etat) => mini(e) >= -1e-9;

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { k, a } = etat;
  const m = M(etat);
  const coupe = (s: number, th: number): V3 => [s * Math.cos(th), 0, s * Math.sin(th)];
  const fleches = Math.abs(a) > 0.03 ? [0.42, 0.75, 1].flatMap((s) => Array.from({ length: s < 0.5 ? 8 : 12 }, (_, j) => ({ s, th: (TOUR * (j + 0.5)) / (s < 0.5 ? 8 : 12) }))) : [];
  return (
    <Pile>
      <Toile label={`Demi-boule coupée : la coupe est teintée par le signe de E ; minimum ${f2(mini(etat))}.`} camera={[1.95, -2.35, 1.35]} labels={[nom('e', [0, -0.02, 0.06], ok(etat) ? 'ℰ ≥ 0' : 'ℰ < 0', encre), nom('s', [-0.9, 0, 0.82], 'Σ', REPERE), ...(Math.abs(a) > 0.25 ? [nom('x', coupe(1.08 + 0.16 * Math.max(0, a), Math.PI / 12), 'X', encre)] : [])]}>
        <ParamSurface key="coque" f={(th, ph) => [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]} u={[0, Math.PI, 32]} v={[0, Math.PI, 32]} color={REPERE} opacity={net(montre, 'bord') ? 0.36 : 0.16} deps={[]} />
        <ParamSurface key="coupe" f={coupe} u={[0, 1, 30]} v={[0, TOUR, 72]} color={GRIS} opacity={net(montre, 'budget') ? 0.9 : 0.35} colorAt={(s) => signe(budget(k, a, s) / 7)} deps={[k, a]} />
        <Polyline3 points={Array.from({ length: 97 }, (_, j) => coupe(1, (TOUR * j) / 96))} color={REPERE} width={2.8} />
        {fleches.map(({ s, th }) => {
          const l = 0.16 * a * s;
          const p = coupe(s, th);
          const q = coupe(s + l, th);
          return <Arrow3 key={`${s}-${th}`} a={[p[0], -0.015, p[2]]} b={[q[0], -0.015, q[2]]} color={encre} width={net(montre, 'champ') ? 1.2 : 0.7} />;
        })}
      </Toile>
      <Cascade
        montre={montre}
        label="L'identité modifiée : le bord, puis l'intérieur."
        groupes={[
          { titre: 'au bord', postes: [{ cle: 'bord', nom: '⟨𝒟ψ, ψ⟩, soit λ', v: 1, color: RESULTAT }, { cle: 'bord', nom: '− η/2', v: -eta(etat) / 2, color: GRIS }] },
          { titre: 'à l’intérieur', postes: [{ cle: 'interieur', nom: '½ |∇ψ|²', v: m.grad / 2, color: AIDE }, { cle: 'interieur champ', nom: '½ |∇ψ + X⊗ψ|²', v: m.modifie / 2, color: OBJET }, { cle: 'budget', nom: '¼ ℰ|ψ|²', v: m.budget, color: m.budget < 0 ? FAUX : REPERE }] },
        ]}
      />
      <Constat>{`$R=${nb(6 * k)}$ ; minimum de $\\mathcal E$ : $${nb(mini(etat))}$ ; $\\eta/2=${nb(eta(etat) / 2)}$, à comparer à $\\lambda=1$.`}</Constat>
    </Pile>
  );
}

const deux = (a: number, b: number) => si(Math.abs(a - b) < 1e-4, `$${nb(a, 3)}$ des deux côtés`, `$${nb(a, 3)}$ et $${nb(b, 3)}$`);
export default definir<Etat>({
  titre: 'un champ qui paie pour la courbure',
  portee: 'Boule de dimension $3$ et de courbure $\\kappa$, donc $R=6\\kappa$, de bord la sphère ronde de rayon $1$ ; $X$ est radial et sort avec $\\langle X,\\nu\\rangle=a$. Les intégrales sont divisées par l’aire du bord.',
  situations: [
    { id: 'paye', nom: '$R<0$, payé par $X$', etat: { k: -0.8, a: 1.2 }, voir: 'La courbure est négative, mais $X$ s’étale : $\\mathcal E\\ge0$ partout. En sortant par le bord, il abaisse $\\eta$ sous $2\\lambda$.' },
    { id: 'plate', nom: 'Boule plate, $X=0$', etat: { k: 0, a: 0 }, voir: 'Tout est nul à l’intérieur : c’est le cas d’égalité, $\\eta=2\\lambda$.' },
    { id: 'sans', nom: '$R<0$ et $X=0$', etat: { k: -0.8, a: 0 }, voir: 'Personne ne paie : la coupe est rouge, la cascade passe à gauche de $0$, et $\\frac\\eta2$ dépasse $\\lambda$.' },
    { id: 'rentre', nom: 'Un champ qui rentre', etat: { k: 0, a: -0.6 }, voir: 'Ici $X$ se resserre au lieu de s’étaler : $\\operatorname{div}X<0$, et la borne tombe même en courbure nulle.' },
  ],
  lectures: {
    'raulot.difficile': {
      'h-M': { montre: 'bord', constat: (e) => si(eta(e) > 0, `$\\eta=${nb(eta(e))}$`) },
      'h-E': { montre: 'budget', constat: (e) => si(ok(e), `minimum : $${nb(mini(e))}$`, `minimum : $${nb(mini(e))}$`), voir: 'La coupe est sarcelle là où $\\mathcal E\\ge0$, rouge là où $\\mathcal E<0$.' },
      'h-phi': { montre: 'bord', constat: () => vrai('$\\lambda=1$ sur la sphère ronde de rayon $1$') },
      reilly: { montre: 'bord interieur', constat: (e) => deux(M(e).grad + M(e).courbure, 1 - Math.sqrt(1 - e.k)) },
      carre: { montre: 'champ', constat: () => vrai() },
      div: { montre: 'champ', constat: (e) => deux(M(e).derive, e.a - M(e).divergence) },
      modif: { montre: 'bord interieur budget', constat: (e) => deux(1 - eta(e) / 2, total(e)), voir: 'Les deux cascades finissent au même endroit.' },
      mit: { montre: 'bord', constat: () => vrai() },
      positif: { montre: 'bord budget', constat: (e) => si(1 >= eta(e) / 2 - 1e-9, `$1\\ge${nb(eta(e) / 2)}$`, `$1<${nb(eta(e) / 2)}$`) },
      bord: { montre: 'bord', constat: () => vrai() },
      fin: { montre: 'bord', constat: (e) => si(1 >= eta(e) / 2 - 1e-9, `$1\\ge${nb(eta(e) / 2)}$`, `$1<${nb(eta(e) / 2)}$`), voir: 'Le total est-il à droite de $0$ ?' },
      'x-thm1': { horsFigure: 'La figure part d’une boule où $X$ est donné. Le théorème 1 doit d’abord construire ce champ par l’équation de Jang : cette étape n’est pas sur la figure.' },
      'x-R': { montre: 'budget', constat: (e) => (ok(e) && e.k < 0 ? faux(`ici $\\mathcal E\\ge0$ partout, et $R=${nb(6 * e.k)}$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => {
    if (e.k === 0 && e.a === 0) return e;
    for (let i = 0; i < 60; i++) {
      const s: Etat = e.a > 0 ? { k: -0.25 - r(), a: 0.4 + 1.6 * r() } : e.a < 0 ? { k: 0, a: -0.3 - 0.8 * r() } : { k: -0.3 - 1.2 * r(), a: 0 };
      if (eta(s) > 0.1 && (e.a <= 0 || mini(s) > 0.05)) return s;
    }
    return e;
  },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Courbure scalaire $R$" value={6 * etat.k} min={-9} max={3} step={0.3} onChange={(R) => change({ ...etat, k: R / 6 })} />
      <Regle label="Champ sortant $a=\langle X,\nu\rangle$" value={etat.a} min={-1.2} max={2.4} step={0.05} onChange={(a) => change({ ...etat, a })} />
    </>
  ),
});
