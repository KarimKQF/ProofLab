/**
 * Dissipatif : Au ne pointe jamais du côté de u. Retrancher Au à λu ne peut donc que l'allonger,
 * et ‖(λ − A)u‖ ≥ λ‖u‖. Toute l'inégalité tient dans un triangle, et dans la projection de son
 * troisième côté sur la direction de u.
 */
import { DraggablePoint, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { add, dot, mul, nb, norm, sub, tourne } from '../geometrie';
import { Nom, Pile } from '../communs';
import { AIDE, Constat, FAUX, Graphe, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

interface Etat { re: number; im: number; lambda: number; u: P2 }
/** A est la multiplication par le nombre complexe re + i·im : Au est u tourné et étiré. */
const A = (e: Etat, u: P2): P2 => [e.re * u[0] - e.im * u[1], e.im * u[0] + e.re * u[1]];
const diss = (e: Etat) => e.re <= 1e-9;

function Figure({ etat, change, montre }: { etat: Etat; change: (e: Etat) => void; montre: ReadonlySet<string> }) {
  const { u, lambda } = etat;
  const au = A(etat, u);
  const lu = mul(u, lambda);
  const d = sub(lu, au);
  const k = dot(d, u) / dot(u, u);
  const ok = diss(etat);
  // Demi-plan permis à Au : à l'opposé de u.
  const n = mul(u, 1 / norm(u));
  const p = tourne(n, Math.PI / 2);
  const G = 7;
  /** Le nom de λu du côté de Au (le pointillé vers λu − Au part de l'autre côté), celui de u en face. */
  const cote = dot(au, p) < 0 ? -17 : 17;
  return (
    <Pile>
      <Graphe x={[-2.6, 3.4]} y={[-1.75, 2.05]} hauteur={393} label="Vecteurs u, Au et lambda u moins Au.">
        <Partie montre={montre} cles="demi-plan"><Poly points={[mul(p, G), mul(p, -G), add(mul(p, -G), n, -G), add(mul(p, G), n, -G)]} fill={AIDE} opacity={0.13} /></Partie>
        <Partie montre={montre} cles="projection"><Segment a={d} b={mul(u, k)} color="var(--line-strong)" width={1.4} dash="4 4" /><Segment a={[0, 0]} b={mul(u, k)} color={k >= lambda - 1e-9 ? AIDE : FAUX} width={6} /></Partie>
        <Partie montre={montre} cles="lu"><Segment a={[0, 0]} b={lu} color={RESULTAT} width={3} arrow /><Nom montre={montre} cle="lu" x={lu[0]} y={lu[1]} dx={cote * p[0]} dy={6 - cote * p[1]} anchor="middle" text="λu" color={RESULTAT} size={18} /></Partie>
        <Partie montre={montre} cles="au demi-plan"><Segment a={[0, 0]} b={au} color={ok ? REPERE : FAUX} width={2.4} arrow /><Nom montre={montre} cle="au demi-plan" x={au[0]} y={au[1]} dx={-8} dy={-10} anchor="end" text="Au" color={ok ? REPERE : FAUX} size={18} /></Partie>
        <Partie montre={montre} cles="difference"><Segment a={[0, 0]} b={d} color={OBJET} width={3} arrow /><Segment a={lu} b={d} color={ok ? REPERE : FAUX} width={1.4} dash="5 4" /><Nom montre={montre} cle="difference" x={d[0]} y={d[1]} dx={8} dy={-8} text="λu − Au" color={OBJET} size={17} /></Partie>
        <DraggablePoint x={u[0]} y={u[1]} onChange={(x, y) => { const m = Math.hypot(x, y); change({ ...etat, u: m < 0.4 ? mul(u, 0.4 / norm(u)) : [x, y] }); }} bounds={[-1.5, 1.5, -1.1, 1.3]} name="Vecteur u" color="var(--text)" label="u" dx={-cote * p[0] + (cote * p[0] > 0 ? 4 : -4)} dy={5 + cote * p[1]} />
      </Graphe>
      <Constat>{ok ? 'Zone teintée : là où $Au$ a le droit d’être. La projection de $\\lambda u-Au$ sur $u$ est au moins aussi longue que $\\lambda u$.' : '$Au$ est du même côté que $u$ : le retrancher raccourcit $\\lambda u$.'}</Constat>
    </Pile>
  );
}

const long = (e: Etat) => norm(sub(mul(e.u, e.lambda), A(e, e.u)));
const val = (e: Etat) => `$${nb(long(e))}$ contre $\\lambda\\|u\\|=${nb(e.lambda * norm(e.u))}$`;
const NON = (e: Etat) => (long(e) < e.lambda * norm(e.u) ? `$${nb(long(e))}<${nb(e.lambda * norm(e.u))}$` : `vrai pour ce $\\lambda$ ; l’inégalité tombe pour $\\lambda>${nb((e.re ** 2 + e.im ** 2) / (2 * e.re))}$`);
export default definir<Etat>({
  titre: 'retrancher un vecteur qui tire en arrière',
  portee: 'Ici $H=\\mathbb C$, vu comme un plan, et $A$ est la multiplication par un nombre complexe $a$. Le calcul de la preuve se fait dans le plan des deux vecteurs $u$ et $Au$, dans tous les espaces.',
  situations: [
    { id: 'dissipatif', nom: '$A$ dissipatif', etat: { re: -0.55, im: 1, lambda: 1.2, u: [1.1, 0.35] }, voir: '$Au$ est dans la zone teintée, à l’opposé de $u$. Le vecteur $\\lambda u-Au$ dépasse donc $\\lambda u$, quelle que soit la rotation.' },
    { id: 'rotation', nom: 'Le cas limite', etat: { re: 0, im: 1.2, lambda: 1, u: [1.1, 0.35] }, voir: '$\\operatorname{Re}\\langle Au,u\\rangle=0$ : $Au$ est orthogonal à $u$. L’inégalité tient encore, de justesse pour la partie le long de $u$.' },
    { id: 'non-dissipatif', nom: '$A$ non dissipatif', etat: { re: 0.95, im: 0.25, lambda: 1, u: [1.1, 0.35] }, voir: '$Au$ tire dans le sens de $u$ : la différence $\\lambda u-Au$ devient minuscule. Pour $A=I$ et $\\lambda=1$, elle est nulle.' },
  ],
  lectures: {
    'lumer-phillips.intermediaire': {
      'h-H': { constat: () => vrai() },
      'h-diss': { montre: 'demi-plan au', constat: (e) => si(diss(e), `$\\mathrm{Re}\\langle Au,u\\rangle=${nb(dot(A(e, e.u), e.u))}$`), voir: 'La zone teintée : là où $Au$ a le droit d’être.' },
      's-u': { montre: 'lu', constat: () => vrai() },
      'h-ferme': { constat: () => vrai(), horsFigure: 'Dans le plan, toute image est fermée. Le contre-exemple est $A$ diagonal de coefficients $-n$ sur les suites à support fini : l’image de $I-A$ est dense et non fermée.' },
      dev: { montre: 'projection au lu', constat: (e) => vrai(`$${nb(dot(sub(mul(e.u, e.lambda), A(e, e.u)), e.u))}=${nb(e.lambda * dot(e.u, e.u))}-(${nb(dot(A(e, e.u), e.u))})$`), voir: 'La longueur épaisse est la projection de $\\lambda u-Au$ sur $u$.' },
      min: { montre: 'projection lu', constat: (e) => si(diss(e), `$${nb(e.lambda * dot(e.u, e.u))}\\le${nb(dot(sub(mul(e.u, e.lambda), A(e, e.u)), e.u))}$`, `$${nb(e.lambda * dot(e.u, e.u))}>${nb(dot(sub(mul(e.u, e.lambda), A(e, e.u)), e.u))}$`) },
      cs: { montre: 'projection difference', constat: () => vrai('une projection est plus courte que le vecteur') },
      chain: { montre: 'projection difference lu', constat: (e) => si(diss(e), undefined, NON(e)) },
      'borne-inf': { montre: 'difference lu', constat: (e) => si(diss(e), val(e), NON(e)), voir: 'Compare la flèche bleue et la flèche orange en déplaçant $u$.' },
      inj: { montre: 'difference', constat: (e) => si(diss(e), '$\\lambda u-Au$ ne s’annule que pour $u=0$', 'pour $A=I$ et $\\lambda=1$, $\\lambda u-Au=0$ pour tout $u$') },
      'inv-borne': { montre: 'difference lu', constat: (e) => si(diss(e), `$\\|R(\\lambda,A)\\|=${nb(1 / Math.hypot(e.lambda - e.re, e.im))}\\le${nb(1 / e.lambda)}$`, `$\\|R(\\lambda,A)\\|=${nb(1 / Math.max(1e-6, Math.hypot(e.lambda - e.re, e.im)))}$ et $\\frac1\\lambda=${nb(1 / e.lambda)}$`) },
      'im-fermee': { constat: () => vrai('toujours vrai dans le plan') },
      fin: { montre: 'difference lu', constat: (e) => si(diss(e), val(e), NON(e)) },
      'x-sens': { montre: 'difference lu', constat: (e) => (diss(e) ? faux(val(e)) : null) },
      'x-reel': { montre: 'au demi-plan', constat: (e) => (Math.abs(e.im) > 0.02 ? faux(`$\\langle Au,u\\rangle=(${nb(e.re)}+${nb(e.im)}\\,i)\\,\\|u\\|^2$`) : null) },
    },
  },
  Figure,
  hasard: (r, e) => ({ re: e.re > 0 ? 0.6 + 0.5 * r() : e.re < 0 ? -0.2 - 0.7 * r() : 0, im: 0.2 + r(), lambda: e.re > 0 ? 0.9 + 0.4 * r() : 0.6 + r(), u: mul(tourne([1, 0], -0.6 + 1.6 * r()), 0.8 + 0.4 * r()) }),
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="$\lambda$" value={etat.lambda} min={0.1} max={2} step={0.05} onChange={(lambda) => change({ ...etat, lambda })} />
      <Regle label="$\operatorname{Re}a$" value={etat.re} min={-1.2} max={1.2} step={0.05} onChange={(re) => change({ ...etat, re: Math.abs(re) < 0.02 ? 0 : re })} />
      <Regle label="$\operatorname{Im}a$" value={etat.im} min={-1.5} max={1.5} step={0.05} onChange={(im) => change({ ...etat, im })} />
    </>
  ),
});
