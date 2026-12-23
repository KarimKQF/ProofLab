/**
 * Stokes sur le demi-plan : on découpe en petits carrés et on additionne les circulations. Les
 * côtés intérieurs s'annulent, il ne reste que le bord. Sans support compact, une partie de la
 * somme part à l'infini.
 */
import { Arrow, Label, Plot, Poly, Segment } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { nb } from '../geometrie';
import { AIDE, FAUX, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'compact' | 'infini' | 'envers';
interface Etat {
  cas: Cas;
  n: number;
}
const bosse = (r: number) => (Math.abs(r) < 1 ? Math.exp(1 - 1 / (1 - r * r)) : 0);
const X0 = -1.5;
const X1 = 1.5;
const Y1 = 1.8;
const forme = (cas: Cas) => ({
  P: (x: number, y: number) => bosse(x / 1.3) * (cas === 'infini' ? 1 : bosse(y / 1.6)),
  Q: (x: number, y: number) => (cas === 'infini' ? 0 : 0.8 * bosse((x - 0.1) / 1.2) * bosse((y - 0.8) / 0.75)),
});
/** Intégrales, au point milieu : ∫∫ ∂xQ, −∫∫ ∂yP sur la bande dessinée, et ∫ P(x, 0) dx. */
function integrales(cas: Cas) {
  const { P, Q } = forme(cas);
  const N = 400;
  const h = (X1 - X0) / N;
  const k = Y1 / N;
  let bord = 0;
  let haut = 0;
  let q = 0;
  for (let i = 0; i < N; i++) {
    const x = X0 + (i + 0.5) * h;
    const y = (i + 0.5) * k;
    bord += P(x, 0) * h;
    haut += P(x, Y1) * h;
    q += (Q(X1, y) - Q(X0, y)) * k;
  }
  return { bord, p: bord - haut, q };
}
const I: Record<Cas, ReturnType<typeof integrales>> = { compact: integrales('compact'), infini: integrales('infini'), envers: integrales('envers') };

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  const { cas, n } = etat;
  const { P, Q } = forme(cas);
  const m = Math.max(1, Math.round(n * 0.6));
  const a = (X1 - X0) / n;
  const b = Y1 / m;
  const moyen = (f: (t: number) => number) => (f(1 / 8) + f(3 / 8) + f(5 / 8) + f(7 / 8)) / 4;
  const cases = Array.from({ length: n * m }, (_, k) => {
    const x = X0 + (k % n) * a;
    const y = Math.floor(k / n) * b;
    const c = a * moyen((t) => P(x + t * a, y)) + b * moyen((t) => Q(x + a, y + t * b)) - a * moyen((t) => P(x + t * a, y + b)) - b * moyen((t) => Q(x, y + t * b));
    return { x, y, c };
  });
  const max = Math.max(1e-9, ...cases.map((k) => Math.abs(k.c)));
  const sens = cas === 'envers' ? -1 : 1;
  const fleches: [number, number][] = [];
  for (let i = 0; i < 13; i++) for (let j = 0; j < 8; j++) fleches.push([X0 + 0.12 + i * 0.23, 0.1 + j * 0.22]);
  return (
    <Plot xDomain={[-1.62, 1.62]} yDomain={[-0.32, 1.95]} width={540} height={378} padding={6} grid={false} ariaLabel={`Demi-plan découpé en ${n * m} cases ; circulation totale ${(sens * (I[cas].p + I[cas].q)).toFixed(2)}, bord ${(sens * I[cas].bord).toFixed(2)}.`}>
      <Partie montre={montre} cles="d cases local">
        {cases.map((k, i) => (
          <Poly key={i} points={[[k.x, k.y], [k.x + a, k.y], [k.x + a, k.y + b], [k.x, k.y + b]]} fill={k.c >= 0 ? RESULTAT : REPERE} opacity={0.75 * (Math.abs(k.c) / max)} stroke="var(--line)" width={0.8} />
        ))}
      </Partie>
      <Partie montre={montre} cles="omega d">
        {fleches.map(([x, y], i) => {
          const u = 0.17 * P(x, y);
          const v = 0.17 * Q(x, y);
          return Math.hypot(u, v) > 0.012 ? <Arrow key={i} a={[x, y]} b={[x + u, y + v]} color={AIDE} width={1.2} /> : null;
        })}
      </Partie>
      <Segment a={[-1.6, 0]} b={[1.6, 0]} color={OBJET} width={montre.has('bord') ? 4 : 2.4} />
      {[-0.9, 0, 0.9].map((x) => <Arrow key={x} a={[x - 0.16 * sens, 0]} b={[x + 0.16 * sens, 0]} color={cas === 'envers' ? FAUX : 'var(--text)'} width={2.4} />)}
      <Label x={-1.55} y={-0.2} text="bord y = 0" color={OBJET} size={14} />
      {net(montre, 'sortante') && <Arrow a={[1.3, 0]} b={[1.3, -0.26]} color={REPERE} width={2} />}
      {net(montre, 'sortante') && <Label x={1.36} y={-0.22} text="ν" color={REPERE} size={16} />}
      {cas === 'infini' && net(montre, 'fuite') && [-0.6, -0.2, 0.2, 0.6].map((x) => <Arrow key={x} a={[x, 1.66]} b={[x, 1.92]} color={FAUX} width={2} />)}
    </Plot>
  );
}

const compact = (e: Etat) => e.cas !== 'infini';
const FUITE = (e: Etat) => `$${nb(I[e.cas].p)}\\neq${nb(I[e.cas].bord)}$ : $P$ ne s’annule pas en haut`;
const S = (e: Etat) => (e.cas === 'envers' ? -1 : 1);

export default definir<Etat>({
  titre: 'circulation dans le demi-plan',
  portee: 'La figure montre la première moitié de la preuve, sur le demi-plan. Le recollement par une partition de l’unité ramène toute surface compacte à ce cas.',
  situations: [
    { id: 'compact', nom: 'Support compact', etat: { cas: 'compact', n: 10 }, voir: 'La couleur est $d\\omega$ : la somme des petites circulations est exactement la circulation le long du bord.' },
    { id: 'infini', nom: 'Sans support compact', etat: { cas: 'infini', n: 10 }, voir: 'Ici $P$ ne dépend pas de $y$ : $d\\omega=0$ partout, et pourtant l’intégrale sur le bord n’est pas nulle. Le terme qui manque est rejeté à l’infini, vers le haut.' },
    { id: 'envers', nom: 'Bord à l’envers', etat: { cas: 'envers', n: 10 }, voir: 'Le bord est parcouru dans le mauvais sens : les deux intégrales sont opposées.' },
  ],
  lectures: {
    'stokes.difficile': {
      'h-omega': { montre: 'omega fuite', constat: (e) => si(compact(e), undefined, '$P$ ne s’annule pas quand $y\\to\\infty$') },
      'h-orient': { montre: 'bord sortante', constat: (e) => si(e.cas !== 'envers', undefined, 'le bord est parcouru vers les $x$ décroissants') },
      domega: { montre: 'd omega', constat: () => vrai(), voir: 'Orange : $d\\omega>0$. Violet : $d\\omega<0$.' },
      'q-nul': { montre: 'omega cases', constat: (e) => si(Math.abs(I[e.cas].q) < 1e-6, `$${nb(I[e.cas].q)}$`), voir: 'Sur une ligne horizontale, $Q$ part de $0$ et revient à $0$.' },
      'p-bord': { montre: 'bord fuite cases', constat: (e) => si(Math.abs(I[e.cas].p - I[e.cas].bord) < 1e-3, `$${nb(I[e.cas].p)}=${nb(I[e.cas].bord)}$`, FUITE(e)), voir: 'Sur une ligne verticale, $P$ part de $P(x,0)$ et doit arriver à $0$.' },
      bord: { montre: 'bord', constat: (e) => si(e.cas !== 'envers', `$${nb(I[e.cas].bord)}$`, `$${nb(-I[e.cas].bord)}\\neq${nb(I[e.cas].bord)}$`) },
      demi: { montre: 'cases bord fuite', constat: (e) => { const d = I[e.cas].p + I[e.cas].q; const b = S(e) * I[e.cas].bord; return si(Math.abs(d - b) < 1e-3, `$${nb(d)}=${nb(b)}$`, `$${nb(d)}\\neq${nb(b)}$`); }, voir: 'Deux carrés voisins parcourent leur côté commun en sens contraires : seuls les côtés du bord restent.' },
      'h-M': { montre: 'local', constat: (e) => (e.cas === 'infini' ? null : vrai()) },
      local: { montre: 'local bord', constat: (e) => (e.cas === 'infini' ? null : si(e.cas === 'compact', undefined, 'le signe est faux dans chaque carte')) },
      'somme-d': { montre: 'local', constat: () => vrai('$\\sum_id\\rho_i=d(1)=0$') },
      fin: { montre: 'cases bord fuite', constat: (e) => si(e.cas === 'compact', `$${nb(I.compact.p + I.compact.q)}=${nb(I.compact.bord)}$`, e.cas === 'infini' ? FUITE(e) : 'les deux membres sont opposés') },
      'x-signe': { montre: 'bord fuite', constat: (e) => faux(`$${nb(I[e.cas].p)}\\neq${nb(-I[e.cas].bord)}$`) },
      'x-reste': { montre: 'local', constat: () => faux('$\\sum_id\\rho_i\\wedge\\omega=d(1)\\wedge\\omega=0$') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 3 + Math.floor(18 * r()) }),
  Reglages: ({ etat, change }) => <Regle label="Finesse du découpage" value={etat.n} min={2} max={24} step={1} onChange={(n) => change({ ...etat, n })} format={(v) => `${v * Math.max(1, Math.round(v * 0.6))} cases`} />,
});
