/**
 * Les estimations de Galerkin, calculées pour de vrai : −u'' sur ]0,π[, base spectrale sin(kx).
 * On suit la somme ‖u_n(t)‖² + ∫‖u_n‖²_V sous sa borne, et on voit pourquoi le sup et l'intégrale
 * ne se cumulent pas. En face, une base qui n'est pas spectrale, où projeter peut allonger.
 */
import { Curve, Dot, f2, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { memo } from '../alea';
import { Aire, Barres, courbe, Nom, Pile } from '../communs';
import { AIDE, FAUX, Graphe, OBJET, Partie, Regle, RESULTAT } from '../outils';
import { MathText } from '@/components/Math';

interface Etat { spectral: boolean; n: number; F: number; t: number }
const T = 1.5;
const K = 40;
const phi = (k: number, x: number) => Math.sqrt(2 / Math.PI) * Math.sin(k * x);
/** Donnée initiale en forme de tente décalée, second membre à deux modes. */
const c0 = (k: number) => (1.9 * Math.sin(1.05 * k)) / (k * k);
const fk = (F: number, k: number) => (k === 2 ? F : k === 4 ? 0.7 * F : 0);
const coef = (F: number, k: number, t: number) => { const q = Math.exp(-k * k * t); return c0(k) * q + (fk(F, k) / (k * k)) * (1 - q); };
const U0 = Array.from({ length: 4000 }, (_, i) => c0(i + 1) ** 2).reduce((a, b) => a + b, 0);
const f2V = (F: number) => fk(F, 2) ** 2 / 4 + fk(F, 4) ** 2 / 16;
const P = 150;
/** Pour chaque instant : ‖u_n‖², puis ∫₀ᵗ‖u_n‖²_V. */
const bilan = memo((n: number, F: number): { H: number[]; D: number[] } => {
  const H: number[] = [];
  const D: number[] = [0];
  let avant = 0;
  for (let i = 0; i <= P; i++) {
    const t = (i * T) / P;
    let a = 0; let v = 0;
    for (let k = 1; k <= n; k++) { const c = coef(F, k, t); a += c * c; v += k * k * c * c; }
    H.push(a);
    if (i) D.push(D[i - 1]! + ((v + avant) * T) / (2 * P));
    avant = v;
  }
  return { H, D };
});
const u = (e: Etat, x: number, n = e.n, t = e.t) => { let s = 0; for (let k = 1; k <= n; k++) s += coef(e.F, k, t) * phi(k, x); return s; };

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { spectral, n, F, t } = etat;
  if (!spectral) {
    return (
      <Pile>
        <Graphe x={[0, Math.PI]} y={[-0.75, 1.5]} hauteur={222} titre="v = φ₁, et sa projection sur W = Vect(φ₁ + φ₂)" gradue={[[0, '0'], [Math.PI, 'π']]} label="Fonction et sa projection sur un sous-espace non spectral.">
          <Partie montre={montre} cles="v"><Curve points={courbe((x) => phi(1, x), 0, Math.PI)} color={OBJET} width={2.6} /><Nom montre={montre} cle="v" x={2.2} y={phi(1, 2.2)} dx={10} dy={-6} text="v" color={OBJET} size={18} /></Partie>
          <Partie montre={montre} cles="projection"><Curve points={courbe((x) => (phi(1, x) + phi(2, x)) / 2, 0, Math.PI)} color={FAUX} width={2.6} /><Nom montre={montre} cle="projection" x={0.95} y={0.72} dx={-10} dy={-12} anchor="end" text="P v" color={FAUX} size={18} /></Partie>
        </Graphe>
        <Graphe x={[0.4, 4.6]} y={[-0.25, 1.85]} hauteur={186} titre="carrés des normes, avant et après projection" label="Carrés des normes dans H et dans V.">
          <Partie montre={montre} cles="projection v"><Barres v={[1, 0.5, 1, 1.25]} color={(i) => (i === 3 ? FAUX : i % 2 ? RESULTAT : OBJET)} opacity={0.85} /><Segment a={[2.6, 1]} b={[4.4, 1]} color="var(--line-strong)" width={1.3} dash="5 4" /></Partie>
          {['v, dans H', 'Pv, dans H', 'v, dans V', 'Pv, dans V'].map((s, i) => <Nom key={s} montre={montre} cle="projection v" x={i + 1} y={0} dy={20} anchor="middle" text={s} color="var(--text-2)" size={14.5} />)}
          <Nom montre={montre} cle="projection" x={4} y={1.25} dy={-8} anchor="middle" text="5/4" color={FAUX} size={17} />
        </Graphe>
      </Pile>
    );
  }
  const { H, D } = bilan(n, F);
  const pts = (v: (i: number) => number): P2[] => H.map((_, i): P2 => [(i * T) / P, v(i)]);
  const borne = U0 + T * f2V(F);
  const cumul = Math.max(...H) + D.at(-1)!;
  const haut = 1.5 * Math.max(borne, montre.has('cumul') ? cumul : 0);
  const i = Math.round((t / T) * P);
  return (
    <Pile>
      <Graphe x={[0, Math.PI]} y={[-0.7, 2.35]} hauteur={206} titre={`uₙ à l’instant t = ${f2(t)}, n = ${n}`} gradue={[[0, '0'], [Math.PI, 'π']]} label={`Solution approchée à l'instant ${t.toFixed(2)} avec ${n} modes.`}>
        <Partie montre={montre} cles="depart"><Curve points={courbe((x) => u(etat, x, K, 0), 0, Math.PI)} color="var(--line-strong)" width={1.6} dash="5 4" /></Partie>
        <Partie montre={montre} cles="limite"><Curve points={courbe((x) => u(etat, x, K), 0, Math.PI)} color={RESULTAT} width={2} dash="7 4" /></Partie>
        <Partie montre={montre} cles="u"><Curve points={courbe((x) => u(etat, x), 0, Math.PI)} color={OBJET} width={2.6} /></Partie>
      </Graphe>
      <Graphe x={[0, T]} y={[-0.07 * haut, haut]} hauteur={214} titre="carré de la norme, plus l’intégrale déjà accumulée" gradue={[[0, '0'], [t, 't'], [T, 'T']]} label="Bilan des estimations en fonction du temps.">
        <Partie montre={montre} cles="H"><Aire points={pts((j) => H[j]!)} color={OBJET} opacity={0.35} /></Partie>
        <Partie montre={montre} cles="D"><Curve points={pts((j) => H[j]! + D[j]!)} color={AIDE} width={2.4} />{[0.2, 0.4, 0.6, 0.8, 1].map((q) => { const j = Math.round(q * P); return <Segment key={q} a={[(j * T) / P, H[j]!]} b={[(j * T) / P, H[j]! + D[j]!]} color={AIDE} width={1.2} dash="3 4" />; })}</Partie>
        <Partie montre={montre} cles="borne"><Curve points={pts((j) => U0 + ((j * T) / P) * f2V(F))} color={RESULTAT} width={2.2} /></Partie>
        {montre.has('cumul') && <><Segment a={[0, cumul]} b={[T, cumul]} color={FAUX} width={2} dash="6 4" /><Nom montre={montre} cle="cumul" x={T} y={cumul} dx={-6} dy={-8} anchor="end" text="sup + intégrale jusqu’à T" color={FAUX} size={15} /></>}
        <Dot x={t} y={H[i]!} r={5.5} color={OBJET} /><Dot x={t} y={H[i]! + D[i]!} r={5.5} color={AIDE} />
      </Graphe>
      <p className="flex flex-wrap justify-center gap-x-4 text-[13px] text-text-2"><span style={{ color: OBJET }}><MathText text="‖uₙ‖² dans H" /></span><span style={{ color: AIDE }}><MathText text="+ intégrale de ‖uₙ‖² dans V" /></span><span style={{ color: RESULTAT }}><MathText text="borne donnée par u₀ et f" /></span></p>
    </Pile>
  );
}

const B = (e: Etat) => bilan(e.n, e.F);
const ici = (e: Etat) => Math.round((e.t / T) * P);
/** Constat chiffré pour la base spectrale, muet sinon. */
const S = (e: Etat, m: () => string) => (e.spectral ? vrai(m()) : vrai());
const muet = (e: Etat, m?: () => string) => (e.spectral ? vrai(m?.()) : null);
export default definir<Etat>({
  titre: 'un bilan qui ne déborde pas',
  portee: 'L’équation affichée est $u\'-u\'\'=f$ sur $]0,\\pi[$, résolue exactement mode par mode. Les bornes de la preuve valent pour tout opérateur de ce type.',
  situations: [
    { id: 'spectral', nom: 'Base spectrale', etat: { spectral: true, n: 4, F: 1.4, t: 0.35 }, voir: 'La courbe sarcelle ajoute à $\\|u_n(t)\\|^2$ tout ce qui a été accumulé dans l’intégrale : elle reste sous la borne orange, pour tout $n$.' },
    { id: 'sans-f', nom: '$f=0$', etat: { spectral: true, n: 6, F: 0, t: 0.35 }, voir: 'Sans second membre, le $\\sup$ est atteint en $t=0$ et l’intégrale à la fin : leur somme dépasse la borne. Elles ne sont jamais grandes en même temps.' },
    { id: 'oblique', nom: 'Base non spectrale', etat: { spectral: false, n: 1, F: 0, t: 0.35 }, voir: 'Projeter $\\varphi_1$ sur la droite de $\\varphi_1+\\varphi_2$ la raccourcit dans $H$, mais l’allonge dans $V$ : la projection a gagné des oscillations.' },
  ],
  lectures: {
    'galerkin.intermediaire': {
      'h-gal': { montre: 'u', constat: () => vrai() },
      'h-base': { montre: 'projection v', constat: (e) => si(e.spectral, undefined, '$\\varphi_1+\\varphi_2$ n’est pas une fonction propre') },
      ident: { montre: 'H D', constat: () => vrai() },
      young: { montre: 'D borne', constat: () => vrai() },
      int: { montre: 'H D borne', constat: (e) => S(e, () => `$${nb(B(e).H[ici(e)]!)}+${nb(B(e).D[ici(e)]!)}\\le${nb(U0 + e.t * f2V(e.F))}$`) },
      pn: { montre: 'projection v', constat: (e) => si(e.spectral, `$\\|P_nu_0\\|^2=${nb(Array.from({ length: e.n }, (_, i) => c0(i + 1) ** 2).reduce((a, b) => a + b, 0), 3)}\\le${nb(U0, 3)}$`, '$\\|Pv\\|_V^2=\\frac54\\|v\\|_V^2$'), horsFigure: 'Avec une autre base, la projection reste courte dans $H$, pas dans $V$. La conclusion peut survivre ; c’est la borne sur $u_n\'$ qui ne s’obtient plus ainsi.' },
      est: { montre: 'H D borne', constat: (e) => S(e, () => `à l’instant $t$ : $${nb(B(e).H[ici(e)]! + B(e).D[ici(e)]!)}\\le${nb(U0 + e.t * f2V(e.F))}$`), voir: 'Déplace $t$ : la courbe sarcelle reste sous la courbe orange.' },
      est2: { montre: 'cumul borne', constat: (e) => S(e, () => `$${nb(Math.max(...B(e).H) + B(e).D.at(-1)!)}\\le2\\times${nb(U0 + T * f2V(e.F))}$`) },
      dual: { montre: 'u', constat: (e) => muet(e) },
      deriv: { montre: 'u', constat: (e) => muet(e) },
      ext: { montre: 'u limite', constat: (e) => muet(e, () => 'ici toute la suite converge vers la courbe orange') },
      gu: { montre: 'u limite', constat: (e) => muet(e) },
      fin: { montre: 'H D borne limite', constat: (e) => muet(e) },
      'x-poly': { montre: 'cumul borne', constat: (e) => { if (!e.spectral) return null; const g = Math.max(...B(e).H) + B(e).D.at(-1)!; const b = U0 + T * f2V(e.F); return si(g <= b, `vrai pour ces données : $${nb(g)}\\le${nb(b)}$`, `$${nb(g)}>${nb(b)}$`); }, voir: 'Essaie avec $f=0$.' },
      'x-fort': { constat: () => faux('$w_k=\\frac1k\\varphi_k$, constante en temps, est de norme $1$ dans $V$, et ces fonctions restent à distance $\\sqrt2$ dans $V$') },
      'x-proj': { montre: 'projection v', constat: (e) => (e.spectral ? null : faux('$\\|Pv\\|_V^2=\\frac54$ et $\\|v\\|_V^2=1$')) },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: e.spectral ? 1 + Math.floor(10 * r()) : 1, F: e.F === 0 ? 0 : 0.5 + 1.8 * r(), t: 0.05 + 1.35 * r() }),
  Reglages: ({ etat, change }) => (!etat.spectral ? null : (
    <>
      <Regle label="Instant $t$" value={etat.t} min={0} max={T} step={0.01} onChange={(t) => change({ ...etat, t })} />
      <Regle label="Nombre de modes $n$" value={etat.n} min={1} max={12} step={1} format={(x) => String(x)} onChange={(n) => change({ ...etat, n })} />
      <Regle label="Taille de $f$" value={etat.F} min={0} max={2.5} step={0.1} onChange={(F) => change({ ...etat, F })} />
    </>
  )),
});
