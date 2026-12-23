/**
 * D'où viennent μ et J dans D̃² = ∇̃*∇̃ + ½(μ + J·τ). Chaque étape de la preuve ajoute un vecteur dans
 * l'espace (J, μ) : Lichnerowicz donne R/2 vers le haut, D̃² ajoute k²/2 et −∇k, ∇̃*∇̃ retire |K|²/2 et
 * ajoute div K. Les trois flèches bout à bout mènent au point (J, μ).
 */
import { Arrow3, Patch3, Point3, Segment3 } from '@/atlas-interactif/kit3d';
import { f2 } from '@/atlas-interactif/kit2d';
import { Cascade, Cone3 } from '../bord';
import { Pile } from '../communs';
import { nb, type P2, type V3 } from '../geometrie';
import { AIDE, Constat, FAUX, GRIS, net, OBJET, Regle, REPERE, RESULTAT } from '../outils';
import { nom, Toile, useEncre } from '../outils3d';
import { definir, faux, vrai } from '../types';

interface Etat {
  R: number;
  /** Valeurs propres de K. */
  K: [number, number, number];
  /** ∇k et div K, pris dans un plan. */
  g: P2;
  d: P2;
}
const tr = (e: Etat) => e.K[0] + e.K[1] + e.K[2];
const n2 = (e: Etat) => e.K[0] ** 2 + e.K[1] ** 2 + e.K[2] ** 2;
const mu = (e: Etat) => (e.R + tr(e) ** 2 - n2(e)) / 2;
const J = (e: Etat): P2 => [e.d[0] - e.g[0], e.d[1] - e.g[1]];
const nJ = (e: Etat) => Math.hypot(...J(e));
const vecteur = (v: P2) => `(${nb(v[0])}\\,;\\,${nb(v[1])})`;
const sansK = (e: Etat) => n2(e) < 1e-12 && Math.hypot(...e.g) + Math.hypot(...e.d) < 1e-12;

const E = 0.62;
const Z0 = -0.85;
const pt = (v: P2, z: number): V3 => [E * v[0], E * v[1], E * z + Z0];

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const encre = useEncre();
  const { R, g } = etat;
  const [k2, q] = [tr(etat) ** 2 / 2, n2(etat) / 2];
  const o = pt([0, 0], 0);
  const a = pt([0, 0], R / 2);
  const b = pt([-g[0], -g[1]], R / 2 + k2);
  const p = pt(J(etat), mu(etat));
  const signe = pt([g[0], g[1]], R / 2 + k2);
  const croise = pt([0, 0], R / 2 + k2);
  const dedans = mu(etat) >= nJ(etat);
  const vif = dedans ? RESULTAT : FAUX;
  const t = (cle: string) => (net(montre, cle) ? 2.4 : 1);
  return (
    <Pile>
      <Toile
        label={`Chemin de l'origine au point (J, μ), avec μ = ${f2(mu(etat))} et |J| = ${f2(nJ(etat))}.`}
        camera={[2.85, -2.95, 1.55]}
        labels={[nom('p', p, '(J, μ)', vif), nom('c', [-1.62, 0.2, E * 2.62 + Z0], 'μ = |J|', REPERE), ...(net(montre, 'lich') && Math.abs(R) > 0.2 ? [nom('a', pt([0, 0], R / 4), 'R/2', AIDE)] : []), ...(montre.has('signe') ? [nom('s', signe, 'mauvais signe', FAUX)] : montre.has('croise') ? [nom('s', croise, 'sans ∇k', FAUX)] : [])]}
      >
        <Cone3 h={2.6} e={E} z0={Z0} color={REPERE} opacity={net(montre, 'cone') ? 0.2 : 0.08} />
        <Patch3 c={[0, 0, Z0]} a={[1, 0, 0]} b={[0, 1, 0]} s={1.62} color={GRIS} opacity={0.07} trait={0.6} />
        {Math.abs(R) > 0.02 && <Arrow3 a={o} b={a} color={AIDE} width={t('lich')} />}
        {(k2 > 0.01 || Math.hypot(...g) > 0.02) && <Arrow3 a={a} b={b} color={OBJET} width={t('Dt2')} />}
        {(q > 0.01 || Math.hypot(...etat.d) > 0.02) && <Arrow3 a={b} b={p} color={REPERE} width={t('lap')} />}
        {montre.has('signe') && <Arrow3 a={a} b={signe} color={FAUX} width={2} />}
        {montre.has('croise') && <Arrow3 a={a} b={croise} color={FAUX} width={2} />}
        <Segment3 a={p} b={pt(J(etat), 0)} color={encre} width={1} dashed />
        <Segment3 a={o} b={pt(J(etat), 0)} color={encre} width={1.2} />
        <Point3 p={o} color={encre} size={0.045} />
        <Point3 p={p} color={vif} size={0.075} />
      </Toile>
      <Cascade
        montre={montre}
        label="Construction de μ."
        groupes={[{ titre: `μ, construit étape par étape ; en face, |J| = ${f2(nJ(etat))}`, postes: [{ cle: 'lich', nom: 'R/2', v: R / 2, color: AIDE }, { cle: 'Dt2', nom: '+ k²/2', v: k2, color: OBJET }, { cle: 'lap', nom: '− |K|²/2', v: -q, color: REPERE }] }]}
      />
      <Constat>{dedans ? `$\\mu=${nb(mu(etat))}$ : le point est dans le cône, le terme ajouté est positif.` : `$\\mu=${nb(mu(etat))}$ : le point est hors du cône. La formule reste vraie, mais le terme ajouté n’est plus positif.`}</Constat>
    </Pile>
  );
}

export default definir<Etat>({
  titre: 'trois flèches jusqu’à $(J,\\mu)$',
  portee: 'En un point d’une variété de dimension $3$, avec $K$ diagonale. Les vecteurs $\\nabla k$ et $\\operatorname{div}K$ sont pris dans un plan. Chaque flèche est le double du terme ajouté par une étape.',
  situations: [
    { id: 'dedans', nom: 'Dans le cône', etat: { R: 2.2, K: [0.9, 0.5, 0.3], g: [0.55, -0.35], d: [1.15, 0.35] }, voir: 'La flèche sarcelle vient de Lichnerowicz, la bleue de $\\widetilde D^2$, la violette de $\\widetilde\\nabla^*\\widetilde\\nabla$. Bout à bout, elles mènent à $(J,\\mu)$.' },
    { id: 'zero', nom: '$K=0$', etat: { R: 2.4, K: [0, 0, 0], g: [0, 0], d: [0, 0] }, voir: 'Il ne reste que la première flèche : $\\mu=\\frac R2$ et $J=0$. C’est la formule de Lichnerowicz ordinaire.' },
    { id: 'dehors', nom: 'Hors du cône', etat: { R: 0.6, K: [0.9, -0.6, 0.3], g: [-0.7, 0.2], d: [0.5, 0.4] }, voir: 'La formule reste exacte, mais le point sort du cône : le terme $\\frac12(\\mu+J\\cdot\\tau)$ a perdu son signe.' },
  ],
  lectures: {
    'donnees-initiales.difficile': {
      'h-tau': { montre: 'cone', constat: () => vrai() },
      'h-K': { montre: 'cone', constat: (e) => vrai(`$k=${nb(tr(e))}$, $|K|^2=${nb(n2(e))}$, $\\mu=${nb(mu(e))}$`) },
      Dt: { montre: 'Dt2', constat: (e) => vrai(`ici $k=${nb(tr(e))}$`) },
      Dt2: { montre: 'Dt2', constat: (e) => vrai(`la flèche bleue : $\\frac{k^2}2=${nb(tr(e) ** 2 / 2)}$ en hauteur, $-\\nabla k=${vecteur([-e.g[0], -e.g[1]])}$ à plat`) },
      adj: { montre: 'lap', constat: (e) => vrai(`$\\frac14|K|^2=${nb(n2(e) / 4)}$`) },
      lap: { montre: 'lap', constat: (e) => vrai(`la flèche violette : $-\\frac12|K|^2=${nb(-n2(e) / 2)}$ en hauteur, $\\operatorname{div}K=${vecteur(e.d)}$ à plat`) },
      lich: { montre: 'lich', constat: (e) => vrai(`la flèche sarcelle : $\\frac R2=${nb(e.R / 2)}$`) },
      diff: { montre: 'lich Dt2 lap', constat: (e) => vrai(`les trois flèches mènent à $\\mu=${nb(mu(e))}$ et $J=${vecteur(J(e))}$`) },
      fin: { montre: 'cone', constat: (e) => vrai(`$\\mu=${nb(mu(e))}$, $|J|=${nb(nJ(e))}$`) },
      'x-plus': { montre: 'signe', constat: (e) => (sansK(e) ? vrai('ici $k=0$') : faux(`$\\sum_ie_i\\cdot K(e_i)=-k=${nb(-tr(e))}$ : avec l’autre signe, la flèche bleue part du mauvais côté`)) },
      'x-croise': { montre: 'croise', constat: (e) => (sansK(e) ? vrai('ici $k=0$') : faux(`il manque $\\nabla k=${vecteur(e.g)}$, et il reste un terme d’ordre un`)) },
    },
  },
  Figure,
  hasard: (r, e) => {
    if (sansK(e)) return { ...e, R: 0.8 + 2.4 * r() };
    const c = () => -0.7 + 1.4 * r();
    const bon = mu(e) >= nJ(e);
    for (let i = 0; i < 60; i++) {
      const s: Etat = { R: bon ? 1.4 + 1.4 * r() : -0.6 + 1.6 * r(), K: [0.3 + 0.7 * r(), c(), c()], g: [c(), c()], d: [c(), c()] };
      if (mu(s) >= nJ(s) === bon && Math.abs(mu(s)) < 2.5 && Math.abs(tr(s)) > 0.15) return s;
    }
    return e;
  },
  Reglages: ({ etat, change }) => (
    <>
      <Regle label="Courbure scalaire $R$" value={etat.R} min={-1} max={4} step={0.1} onChange={(R) => change({ ...etat, R })} />
      <Regle label="Première valeur propre de $K$" value={etat.K[0]} min={-1.2} max={1.2} step={0.05} onChange={(x) => change({ ...etat, K: [x, etat.K[1], etat.K[2]] })} />
      <Regle label="Première coordonnée de $\nabla k$" value={etat.g[0]} min={-1} max={1} step={0.05} onChange={(x) => change({ ...etat, g: [x, etat.g[1]] })} />
    </>
  ),
});
