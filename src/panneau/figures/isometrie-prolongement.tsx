/**
 * Prolonger une isométrie. H = B sur [0, 1], et H^n sa version en escalier à 2^n marches :
 * ‖H − H^n‖² = 1/(2·2^n), et le pas suivant est perpendiculaire à ce qui reste. Les points
 * tracent donc une spirale de triangles rectangles isocèles, que I recopie sans la déformer.
 */
import { Curve, Dot, Label, Plot, Poly, Segment, type P2 } from '@/atlas-interactif/kit2d';
import { definir, faux, si, vrai } from '../types';
import { brownien, memo } from '../alea';
import { nb } from '../geometrie';
import { AIDE, FAUX, GRIS, net, OBJET, Partie, Regle, REPERE, RESULTAT } from '../outils';

type Cas = 'adapte' | 'connu' | 'oscille';
interface Etat { cas: Cas; n: number; graine: number }
const rayon = (n: number) => Math.sqrt(1 / 2 ** (n + 1));
const spirale = (n: number, tour = 0): P2 => [rayon(n) * Math.cos((n * Math.PI) / 4 + tour), rayon(n) * Math.sin((n * Math.PI) / 4 + tour)];
/** Sommes à gauche et à droite de ∫B dB, sur une trajectoire. */
const sommes = memo((graine: number): { gauche: number; droite: number } => {
  const b = brownien(graine, 12);
  let gauche = 0;
  let droite = 0;
  for (let i = 0; i + 1 < b.length; i++) {
    gauche += b[i]! * (b[i + 1]! - b[i]!);
    droite += b[i + 1]! * (b[i + 1]! - b[i]!);
  }
  return { gauche, droite };
});

function Espace({ x0, nomE, etat, tour, montre, image }: { x0: number; nomE: string; etat: Etat; tour: number; montre: ReadonlySet<string>; image?: boolean }) {
  const { cas, n } = etat;
  const c: P2 = cas === 'adapte' ? [x0 - 0.3, -0.42] : [x0, -0.28];
  const at = ([u, v]: P2, k = 1): P2 => [c[0] + k * u, c[1] + k * v];
  const nomH = image ? 'I(H)' : 'H';
  const pts = Array.from({ length: n + 1 }, (_, k) => spirale(k, tour));
  const titre = (
    <g>
      <Label x={x0} y={1.3} dy={17} text={nomE} anchor="middle" size={16} />
      <Label x={x0} y={1.3} dy={35} text={image ? 'norme √E[X²]' : 'norme √(E∫H²)'} anchor="middle" size={14.5} color="var(--text-2)" />
    </g>
  );
  if (cas === 'oscille') {
    const bouts: P2[] = [[0.78, 0], [-0.78, 0]];
    return (
      <g>
        {titre}
        <Segment a={at(bouts[1]!)} b={at(bouts[0]!)} color={FAUX} width={2.4} dash="6 5" />
        {bouts.map((p, i) => (
          <g key={i}>
            <Dot x={at(p)[0]} y={at(p)[1]} r={i === n % 2 ? 7 : 4.5} color={i === n % 2 ? RESULTAT : OBJET} />
            <Label x={at(p)[0]} y={at(p)[1]} dy={26} anchor="middle" text={image ? (i ? 'n impair' : 'n pair') : i ? 'n impair' : 'n pair'} size={15} color="var(--text-2)" />
          </g>
        ))}
        <Label x={x0} y={c[1]} dy={-12} anchor="middle" text="distance 2" size={15} color={FAUX} />
      </g>
    );
  }
  const plat = cas === 'connu' ? 0.36 : 1;
  const place = (p: P2): P2 => at([p[0], p[1] * plat], cas === 'connu' ? 1 : 1.65);
  return (
    <g>
      {titre}
      {cas === 'connu' && <Poly points={[at([-0.95, -0.3]), at([0.75, -0.3]), at([0.95, 0.34]), at([-0.75, 0.34])]} fill={AIDE} opacity={0.14} stroke={AIDE} width={1} />}
      {cas === 'connu' && <Label x={c[0] - 0.9} y={c[1] - 0.3} dy={20} text={image ? 'leurs images' : 'processus adaptés'} size={14.5} color={AIDE} />}
      <Partie montre={montre} cles="triangles cauchy">
        {pts.slice(0, -1).map((p, k) => <Poly key={k} points={[place([0, 0]), place(p), place(pts[k + 1]!)]} fill={k % 2 ? OBJET : AIDE} stroke={GRIS} width={0.8} opacity={0.2} />)}
        <Curve points={pts.map(place)} color={REPERE} width={2.4} />
      </Partie>
      <Partie montre={montre} cles="points">
        {pts.map((p, k) => <Dot key={k} x={place(p)[0]} y={place(p)[1]} r={k === n ? 7 : 4} color={k === n ? RESULTAT : OBJET} />)}
        <Label x={place(pts[0]!)[0]} y={place(pts[0]!)[1]} dx={9} dy={cas === 'connu' ? 18 : -8} text={image ? 'I(H⁰)' : 'H⁰'} size={15} color={OBJET} halo />
      </Partie>
      {cas === 'connu' && !image && (
        <g>
          <Segment a={at([0, 0])} b={at([0, rayon(0)])} color={FAUX} width={2.6} />
          <Dot x={c[0]} y={c[1] + rayon(0)} r={6} color={FAUX} />
          <Label x={c[0]} y={c[1] + rayon(0)} dx={10} dy={5} text="H = B₁" size={16} color={FAUX} />
          <Label x={c[0]} y={c[1] + 0.42} dx={-8} dy={5} anchor="end" text="0,71" size={15} color={FAUX} />
        </g>
      )}
      <Dot x={c[0]} y={c[1]} r={5} color="var(--text)" />
      {net(montre, 'points', 'triangles') && cas === 'adapte' && <Label x={c[0]} y={c[1]} dx={-9} dy={20} anchor="end" text={nomH} size={17} halo />}
    </g>
  );
}

function Figure({ etat, montre }: { etat: Etat; montre: ReadonlySet<string> }) {
  return (
    <Plot xDomain={[-1.08, 3.28]} yDomain={[-0.98, 1.3]} width={620} height={322} padding={4} grid={false} ariaLabel={`Suite de ${etat.n + 1} approximations et leurs images par l'isométrie.`}>
      <Segment a={[1.1, -0.95]} b={[1.1, 1.2]} color="var(--line)" width={1} />
      <Espace x0={0} nomE="processus" etat={etat} tour={0} montre={montre} />
      <Espace x0={2.2} nomE="variables aléatoires" etat={etat} tour={0.9} montre={montre} image />
      <Segment a={[0.93, 0.92]} b={[1.27, 0.92]} color={RESULTAT} width={2.2} arrow />
      <Label x={1.1} y={0.97} dy={-5} text="I" anchor="middle" size={17} color={RESULTAT} />
    </Plot>
  );
}

const LOIN = 'aucun processus adapté n’est à moins de $0{,}71$ de $H=B_1$';
export default definir<Etat>({
  titre: 'une suite, et sa copie par I',
  portee: 'Les distances à $H$ et entre points voisins sont exactes. Les espaces ont une infinité de dimensions : les autres distances ne se lisent pas sur ce dessin plan.',
  situations: [
    { id: 'adapte', nom: 'H = B, adapté', etat: { cas: 'adapte', n: 4, graine: 4 }, voir: 'Chaque point est une version en escalier de $H=B$. La suite tourne vers $H$, et son image tourne de la même façon vers $I(H)$.' },
    { id: 'connu', nom: 'H connaît la fin', etat: { cas: 'connu', n: 4, graine: 4 }, voir: '$H_s=B_1$ dès le départ : ce processus n’est pas adapté. Les escaliers adaptés s’arrêtent à $0{,}71$ de lui.' },
    { id: 'oscille', nom: 'Bornée, sans plus', etat: { cas: 'oscille', n: 4, graine: 4 }, voir: '$H^n=(-1)^n$ : la norme reste $1$, mais deux termes voisins sont toujours à distance $2$. Les images aussi.' },
  ],
  lectures: {
    'isometrie-ito.difficile': {
      'h-H': { montre: 'points', constat: (e) => (e.cas === 'oscille' ? null : si(e.cas === 'adapte', '$\\mathbb E\\int_0^1B_s^2\\,ds=\\frac12$', '$H_s=B_1$ n’est pas connue à l’instant $s$')) },
      'h-iso': { montre: 'points', constat: () => vrai('les longueurs sont les mêmes à gauche et à droite') },
      approx: { montre: 'points', constat: (e) => si(e.cas === 'adapte', `$\\mathbb E\\int_0^1|H^n_s-H_s|^2ds=\\frac1{2\\cdot2^n}=${nb(rayon(e.n) ** 2, 3)}$ pour $n=${e.n}$`, e.cas === 'connu' ? LOIN : 'cette suite ne s’approche de rien') },
      cauchy: { montre: 'triangles cauchy', constat: (e) => si(e.cas !== 'oscille', `de $H^{${e.n}}$ à $H^{${e.n + 1}}$ : distance $${nb(rayon(e.n) / Math.SQRT2, 3)}$ des deux côtés`, 'deux termes voisins restent à distance $2$') },
      lim: { montre: 'points', constat: (e) => si(e.cas !== 'oscille', undefined, 'les images sautent sans fin d’un point à l’autre') },
      indep: { montre: 'points', constat: (e) => (e.cas === 'adapte' ? vrai() : null) },
      norme: { montre: 'points', constat: (e) => (e.cas === 'oscille' ? null : si(e.cas === 'adapte', '$\\mathbb E[I(H)^2]=\\frac12$', 'la limite a pour norme au carré $\\frac12$, alors que $\\mathbb E\\int_0^1B_1^2\\,ds=1$')) },
      fin: { montre: 'points', constat: (e) => si(e.cas === 'adapte', undefined, e.cas === 'connu' ? 'la limite obtenue n’est pas l’image de $H$ : la norme n’est pas la bonne' : 'il n’y a pas de limite') },
      'x-traj': { montre: 'points', constat: (e) => { const s = sommes(e.graine); return faux(`sur une trajectoire coupée en $4096$ : somme à gauche $${nb(s.gauche)}$, somme à droite $${nb(s.droite)}$. Pour une somme de Riemann ordinaire, l’écart tendrait vers $0$`); } },
      'x-borne': { montre: 'points', constat: (e) => si(e.cas !== 'oscille', 'ici la suite converge, ce qui dit plus que « bornée »', 'norme toujours égale à $1$, et aucune limite') },
    },
  },
  Figure,
  hasard: (r, e) => ({ ...e, n: 1 + Math.floor(7 * r()), graine: Math.floor(500 * r()) }),
  Reglages: ({ etat, change }) => <Regle label="Rang $n$ de l’approximation" value={etat.n} min={0} max={8} step={1} format={(v) => String(v)} onChange={(n) => change({ ...etat, n })} />,
});
