/** Figures en relief des exercices : chargées à part, avec Three.js. */
import { Arrow3, ParamSurface, Patch3, Point3, Polyline3, rgb, Segment3, TriMesh3 } from '@/atlas-interactif/kit3d';
import { add3, base2, cross, dot3, mul3, norm3, unit3, type V3 } from '@/panneau/geometrie';
import { Arc3, nom, Toile as Relief, type Label3 } from '@/panneau/outils3d';
import { AIDE, autour, f2, Fl, graphe, Haut, Legende, Mesures, Nom, OBJET, prod, Pt, REPERE, RESULTAT, Rond, Segment, suite, Toile, Vert, type FigureCalcul, type Vue } from './outils';
import { MathText } from '@/components/Math';

const lit3 = (v: Vue, i: number): V3 | null => {
  const [a, b, c] = [v.n(i, 0), v.n(i, 1), v.n(i, 2)];
  return a === null || b === null || c === null ? null : [a, b, c];
};
/** Ramène une flèche tapée à une longueur visible. */
const court = (w: V3, max: number): V3 => {
  const n = norm3(w);
  return n > max ? mul3(w, max / n) : w;
};

/** Boucle de l'exercice de Frobenius : un carré de côté COTE, dont voici le coin de départ. */
const DEPART = 0.1;
const COTE = 1.1;

/** Mélange de deux couleurs, pour lire une grandeur sur une surface. */
const melange = (a: string, b: string, t: number): [number, number, number] => {
  const [p, q] = [rgb(a), rgb(b)];
  return [0, 1, 2].map((i) => p[i]! + (q[i]! - p[i]!) * Math.min(1, Math.max(0, t))) as [number, number, number];
};

export const FIGURES_RELIEF: Record<string, FigureCalcul> = {
  'niveau-regulier': {
    voir: [
      'Ta flèche $dF_p$ doit sortir de la surface à angle droit.',
      'Ton vecteur $w$ doit être couché dans le plan tangent, sans entrer dans la surface. Tourne la vue pour le vérifier.',
      'Ici, une équation retire une dimension : de l’espace, il reste une surface. Chaque équation indépendante en retire une de plus.',
    ],
    Fig: ({ v }) => {
      const { c: a, p, w } = v.d;
      const niv = a[0] * p[0] ** 2 + a[1] * p[1] ** 2 + a[2] * p[2] ** 2;
      const e = 1.55 / norm3(p);
      const P = mul3(p, e);
      const k = niv * e * e;
      const g: V3 = [2 * a[0] * p[0], 2 * a[1] * p[1], 2 * a[2] * p[2]];
      const [e1, e2] = base2(g);
      const G = lit3(v, 0);
      const tau = v.n(1);
      const T: V3 | null = tau === null ? null : [w[0], w[1], tau];
      const labels: Label3[] = [nom('p', add3(P, unit3(g), -0.16), 'p', 'var(--text)')];
      const fg = G && add3(P, mul3(unit3(G), norm3(G) < 1e-9 ? 0 : 1.05));
      const ft = T && add3(P, mul3(unit3(T), 1.15));
      if (fg) labels.push(nom('g', add3(fg, unit3(G), 0.14), 'dF', v.c(0)));
      if (ft) labels.push(nom('w', add3(ft, unit3(T), 0.14), 'w', v.c(1)));
      const [rx, ry] = [Math.sqrt(1 / a[0]), Math.sqrt(1 / a[1])];
      const surface = (s: number, t: number): V3 => {
        // Coordonnées radiales : c₁x² + c₂y² = ρ², puis z par l'équation du niveau.
        if (a[2] > 0 && k > 0) return [Math.sqrt(k) * rx * Math.sin(s) * Math.cos(t), Math.sqrt(k) * ry * Math.sin(s) * Math.sin(t), Math.sqrt(k / a[2]) * Math.cos(s)];
        const rho = Math.sqrt(Math.max(0, k - a[2] * s * s));
        return [rho * rx * Math.cos(t), rho * ry * Math.sin(t), s];
      };
      // Une surface qui s'évase est coupée un peu au-delà de p : elle ne doit pas l'envelopper.
      const haut = Math.max(Math.abs(P[2]) + 0.35, Math.min(1.9, Math.sqrt(Math.max(0, (4.4 / Math.max(rx, ry) ** 2 - k) / Math.max(1e-9, -a[2])))));
      const nappe = a[2] < 0 && k < 0 ? Math.sqrt(k / a[2]) : 0;
      const morceaux: [number, number, number][] = a[2] > 0 && k > 0 ? [[0, Math.PI, 40]] : k >= 0 ? [[-haut, haut, 32]] : [[nappe, haut, 20], [-haut, -nappe, 20]];
      // La vue se place du côté de p, de biais : la flèche et le plan tangent se lisent tous les deux.
      const camera = mul3(unit3(add3(add3(mul3(unit3(g), 0.62), e1, 0.75), [0, 0, 1], 0.25)), 5.9);
      return (
        <Relief label="Surface de niveau, point p, gradient et vecteur tangent proposés." camera={camera} labels={labels}>
          {morceaux.map((m) => <ParamSurface key={m[0]} f={surface} u={m} v={[0, 2 * Math.PI, 48]} color={OBJET} opacity={0.62} deps={[a.join(), p.join(), m[0]]} />)}
          {morceaux.flatMap(([s0, s1]) => [
            ...suite(s0, s1, 6).map((s) => <Polyline3 key={`p${s0}:${s}`} points={suite(0, 2 * Math.PI, 60).map((t) => surface(s, t))} color={OBJET} width={0.55} />),
            ...suite(0, 2 * Math.PI, 12).slice(1).map((t) => <Polyline3 key={`m${s0}:${t}`} points={suite(s0, s1, 40).map((s) => surface(s, t))} color={OBJET} width={0.55} />),
          ])}
          {v.etape >= 1 && <Patch3 c={P} a={e1} b={e2} s={0.75} color={AIDE} />}
          <Point3 p={P} color={REPERE} size={0.07} />
          {fg && v.etape < 2 && <Arrow3 a={P} b={fg} color={v.c(0)} width={1.5} />}
          {ft && <Arrow3 a={P} b={ft} color={v.c(1)} width={1.5} />}
        </Relief>
      );
    },
  },
  frobenius: {
    voir: [
      'On suit $X$, puis $Y$, puis on revient en arrière. La boucle ne se referme pas : l’écart, en violet, est $g$ multiplié par l’aire parcourue. Ta flèche fait ce calcul avec ton $g$.',
      'Les petits carrés sont les plans $D$. Avec le bon $\\alpha$, la boucle se referme, et les plans se raccordent comme les tuiles d’un toit.',
      'Ta surface doit être tangente à tous les petits carrés, et passer par l’origine.',
    ],
    Fig: ({ v }) => {
      const { type, A, b } = v.d;
      const P = (x: number, y: number) => [y, x * y, y * y][type]!;
      const Q = (x: number, y: number) => [x, x * x, x * y][type]!;
      const bon = type === 0 ? b : type === 1 ? 2 * b : b / 2;
      const al = v.fait(1) ? bon : (v.n(1) ?? A);
      const h = v.f(2);
      const g = v.f(0)?.(DEPART + COTE / 2, DEPART + COTE / 2);
      // Boucle soulevée : le long de X, dz = αP dx ; le long de Y, dz = bQ dy.
      const boucle = [[1, 0], [0, 1], [-1, 0], [0, -1]].reduce<V3[][]>((cotes, [dx, dy]) => {
        let [x, y, z] = cotes.at(-1)?.at(-1) ?? [DEPART, DEPART, 0];
        const pts: V3[] = [[x, y, z]];
        const pas = COTE / 40;
        for (let i = 0; i < 40; i++) {
          const [mx, my] = [x + (dx! * pas) / 2, y + (dy! * pas) / 2];
          z += pas * (dx! * al * P(mx, my) + dy! * b * Q(mx, my));
          x += dx! * pas;
          y += dy! * pas;
          pts.push([x, y, z]);
        }
        return [...cotes, pts];
      }, []);
      const fin = boucle[3]![40]!;
      const sommet = type === 0 ? 1.56 * Math.abs(b) : 1.95 * Math.abs(type === 1 ? b : bon);
      const e = v.etape >= 2 ? 1.1 / Math.max(2.6, sommet) : 1.1 / Math.max(3, ...boucle.flat().map((p) => Math.abs(p[2])));
      const z = (x: number, y: number) => (h ? Math.max(-1.6 / e, Math.min(1.6 / e, h(x, y))) : 0);
      const pts = [-1, -0.5, 0, 0.5, 1].flatMap((x) => [-1, -0.5, 0, 0.5, 1].map((y) => [x, y] as const));
      const ferme = Math.abs(fin[2]) < 1e-9;
      const tape: V3 | null = g === undefined || !Number.isFinite(g) ? null : [DEPART, DEPART, Math.max(-1.8, Math.min(1.8, e * g * COTE * COTE))];
      const labels: Label3[] = [nom('x', [1.6, 0, 0], 'x', 'var(--text-2)'), nom('y', [0, 1.6, 0], 'y', 'var(--text-2)')];
      if (v.etape < 2 && !ferme) labels.push(nom('ecart', [DEPART + 0.2, DEPART + 0.17, (e * fin[2]) / 2], 'écart', REPERE));
      if (v.etape === 0 && tape) labels.push(nom('g', [DEPART - 0.4, DEPART - 0.34, tape[2]], 'g × aire', v.c(0)));
      return (
        <Relief label="Champ de plans, boucle soulevée et surface proposée." camera={[3, -3.4, 2.4]} labels={labels}>
          {pts.map(([x, y]) => <Patch3 key={`${x}:${y}`} c={[x, y, e * z(x, y)]} a={[1, 0, e * al * P(x, y)]} b={[0, 1, e * b * Q(x, y)]} s={0.17} color={v.fait(1) ? AIDE : v.n(1) !== null ? v.c(1) : OBJET} opacity={v.etape === 0 ? 0.25 : 0.5} />)}
          {v.etape < 2 && boucle.map((c, i) => <Polyline3 key={i} points={c.map(([x, y, w]): V3 => [x, y, e * w])} color={i % 2 ? AIDE : OBJET} width={2} />)}
          {v.etape < 2 && !ferme && <Segment3 a={[DEPART, DEPART, 0]} b={[DEPART, DEPART, e * fin[2]]} color={REPERE} width={2.6} />}
          {v.etape < 2 && <Point3 p={[DEPART, DEPART, 0]} color={REPERE} size={0.05} />}
          {v.etape === 0 && tape && <Arrow3 a={[DEPART - 0.13, DEPART - 0.11, 0]} b={[DEPART - 0.13, DEPART - 0.11, tape[2]]} color={v.c(0)} width={1.5} />}
          {h && <ParamSurface f={(x, y) => [x, y, e * z(x, y)]} u={[-1.25, 1.25, 40]} v={[-1.25, 1.25, 40]} color={v.c(2)} opacity={0.5} deps={[h, e]} />}
          {!h && v.etape >= 1 && <Polyline3 points={[[-1.25, -1.25, 0], [1.25, -1.25, 0], [1.25, 1.25, 0], [-1.25, 1.25, 0], [-1.25, -1.25, 0]]} color="#5b6678" width={0.7} />}
        </Relief>
      );
    },
  },
  rodrigues: {
    voir: [
      '$u\\cdot v$ est la hauteur de $v$ le long de l’axe : ton point doit être au pied du trait pointillé.',
      '$u\\times v$ est orthogonal à l’axe et à $v$. Il donne la direction dans laquelle $v$ part en tournant, et sa longueur est le rayon du cercle.',
      'La pointe de $Rv$ doit rester sur le cercle orange : même hauteur le long de l’axe, même distance à l’axe.',
    ],
    Fig: ({ v }) => {
      const { axe, D: Dn, v: w, cs } = v.d;
      const u = mul3(axe as V3, 1 / Dn);
      const e = 1.7 / norm3(w);
      const V = mul3(w as V3, e);
      const s = dot3(u, V);
      const centre = mul3(u, s);
      const bras = add3(V, centre, -1);
      const [ct, st] = [cs[0] / cs[2], cs[1] / cs[2]];
      const th = Math.atan2(st, ct);
      const hyp = v.n(0);
      const croix = lit3(v, 1);
      const R = lit3(v, 2);
      const labels: Label3[] = [nom('u', mul3(u, 2.15), 'u', REPERE), nom('v', mul3(V, 1.1), 'v', OBJET)];
      if (croix && v.etape < 3) labels.push(nom('x', mul3(court(mul3(croix, e), 2.4), 1.1), 'u × v', v.c(1)));
      if (R) labels.push(nom('R', mul3(court(mul3(R, e), 2.4), 1.1), 'Rv', v.c(2)));
      const r = norm3(bras);
      const e1 = r > 1e-9 ? unit3(bras) : base2(u)[0];
      const e2 = cross(u, e1);
      // L'axe se lit de profil : la vue lui est presque perpendiculaire, un peu au-dessus du cercle.
      const cote = add3(add3(mul3(e1, 0.75), e2, 0.66), u, (s >= 0 ? 1 : -1) * 0.42);
      const camera = mul3(unit3(cote), 5.6);
      return (
        <Relief label="Axe, vecteur v et images proposées." camera={camera} labels={labels}>
          <Segment3 a={mul3(u, -2)} b={mul3(u, 2)} color={REPERE} width={1.3} />
          <Arc3 c={centre} e1={e1} e2={e2} r={r} color={RESULTAT} width={1.4} />
          {v.fait(2) && <Arc3 c={centre} e1={e1} e2={e2} r={r} a1={th} color={RESULTAT} width={3.2} />}
          <Arrow3 a={[0, 0, 0]} b={V} color={OBJET} width={1.5} />
          <Segment3 a={V} b={centre} color="#8d99ab" dashed width={0.9} />
          {hyp !== null && <Point3 p={court(mul3(u, hyp * e), 2.4)} color={v.c(0)} size={0.08} />}
          {croix && <Arrow3 a={[0, 0, 0]} b={court(mul3(croix, e), 2.4)} color={v.c(1)} width={1.3} />}
          {R && <Arrow3 a={[0, 0, 0]} b={court(mul3(R, e), 2.4)} color={v.c(2)} width={1.6} />}
          <TriMesh3 positions={[0, 0, 0, ...Array.from({ length: 41 }, (_, k) => { const t = (2 * Math.PI * k) / 40; return add3(add3(centre, e1, r * Math.cos(t)), e2, r * Math.sin(t)); }).flat()]} triangles={Array.from({ length: 40 }, (_, k) => [0, k + 1, k + 2]).flat()} color={OBJET} opacity={0.12} />
        </Relief>
      );
    },
  },
  'revetement-su2': {
    voir: [
      'Les parties imaginaires de $p$, de $p\'$ et de ton produit. Le produit sort du plan de $p$ et $p\'$ : c’est l’effet de $ij=k$. Sous la figure, les normes doivent se multiplier.',
      'À gauche, $q$ est à l’angle $\\frac\\theta2$ sur le cercle. À droite, la rotation qu’il produit tourne de $\\theta$ : ton trait doit passer par la pointe à l’angle double.',
      'À droite, $j$ tourne autour de $i$. Ta flèche doit rester sur le cercle gris, à l’angle $\\theta$, le double de celui de $q$.',
    ],
    Fig: ({ v }) => {
      const { q, x, y } = v.d as { q: number[]; x: number[]; y: number[] };
      const [co, si] = [q[0]! / q[2]!, q[1]! / q[2]!];
      const im3 = (z: readonly number[], e = 1): V3 => [e * z[1]!, e * z[2]!, e * z[3]!];
      const reperes: Label3[] = [nom('i', [1.6, 0, 0], 'i', '#8d99ab'), nom('j', [0, 1.6, 0], 'j', '#8d99ab'), nom('k', [0, 0, 1.6], 'k', '#8d99ab')];
      const axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((d, i) => <Segment3 key={i} a={[0, 0, 0]} b={mul3(d as V3, 1.5)} color="#8d99ab" width={0.5} />);
      if (v.etape === 0) {
        const tape = [0, 1, 2, 3].map((j) => v.n(0, j));
        const z = tape.some((a) => a === null) ? null : (tape as number[]);
        const [nx, ny] = [prod(x, x), prod(y, y)];
        // p et p' à la même échelle ; le produit rapporté à |p|·|p'|, la longueur qu'il doit avoir.
        const e = 1.35 / Math.max(norm3(im3(x)), norm3(im3(y)));
        const [a, b] = [im3(x, e), im3(y, e)];
        const n = cross(a, b);
        const c = z && court(im3(z, 1.5 / Math.sqrt(nx * ny)), 2.1);
        const labels = [...reperes, nom('p', mul3(a, 1.12), 'p', OBJET), nom('p2', mul3(b, 1.12), 'p′', AIDE)];
        if (c) labels.push(nom('pp', mul3(c, 1.12), 'ton produit', v.c(0)));
        return (
          <div>
            <Relief label="Parties imaginaires de p, de p' et du produit proposé." camera={[3.5, 2.8, 2.2]} labels={labels}>
              {axes}
              {norm3(n) > 1e-6 && <Patch3 c={[0, 0, 0]} a={unit3(a)} b={cross(unit3(n), unit3(a))} s={0.95} color={REPERE} opacity={0.16} />}
              <Arrow3 a={[0, 0, 0]} b={a} color={OBJET} width={1.4} />
              <Arrow3 a={[0, 0, 0]} b={b} color={AIDE} width={1.4} />
              {c && <Arrow3 a={[0, 0, 0]} b={c} color={v.c(0)} width={1.7} />}
            </Relief>
            <p className="mt-1 text-center text-[13.5px]">
              <MathText text="|p|² × |p′|² =" /> {nx} × {ny} = <strong className="tabular">{nx * ny}</strong>
              {z && <> · |ton produit|² = <strong className="tabular" style={{ color: v.c(0) }}>{f2(prod(z, z))}</strong></>}
            </p>
          </div>
        );
      }
      const c = autour([[1.25, 1.25], [-1.25, -1.25]], { w: 260, h: 260, marge: 0.02 });
      const cth = v.n(1);
      const im = lit3(v, 2);
      const demi = Math.atan2(si, co);
      const labels: Label3[] = [nom('i', [1.55, 0, 0], 'i', REPERE), nom('j', [0, 1.18, 0], 'j', OBJET), nom('k', [0, 0, 1.18], 'k', '#8d99ab')];
      if (im) labels.push(nom('im', mul3(court(im, 1.5), 1.12), 'q j q̄', v.c(2)));
      return (
        <div className="grid grid-cols-[4fr_6fr] items-center gap-1">
          <Toile c={c} label="Quaternion sur le cercle des unités." grid={false}>
            <Rond c={c} r={1} color="var(--line-strong)" width={1.2} />
            <Fl c={c} a={[0, 0]} b={[1, 0]} nom="1" color="#8d99ab" width={1.4} />
            <Fl c={c} a={[0, 0]} b={[co, si]} nom="q" color={RESULTAT} />
            {v.etape === 1 && <Segment a={[0, 0]} b={[Math.cos(2 * demi), Math.sin(2 * demi)]} color={AIDE} width={2} dash="5 4" />}
            {v.etape === 1 && <Nom c={c} x={Math.cos(2 * demi)} y={Math.sin(2 * demi)} text="θ" color={AIDE} size={15} sens={Math.cos(2 * demi) > 0 ? 1 : -1} dy={-4} />}
            <Nom c={c} x={0.42 * Math.cos(demi / 2)} y={0.42 * Math.sin(demi / 2)} text="θ/2" color={RESULTAT} sens={0} />
            {cth !== null && v.etape === 1 && <Vert c={c} x={cth} nom="cos θ" color={v.c(1)} bas />}
          </Toile>
          <Relief label="Rotation autour de i." camera={[3.5, 1.9, 1.6]} labels={labels}>
            <Segment3 a={[-1.4, 0, 0]} b={[1.4, 0, 0]} color={REPERE} width={1.4} />
            <Arc3 c={[0, 0, 0]} e1={[0, 1, 0]} e2={[0, 0, 1]} r={1} color="#8d99ab" width={0.9} />
            {v.fait(2) && <Arc3 c={[0, 0, 0]} e1={[0, 1, 0]} e2={[0, 0, 1]} r={1} a1={2 * demi} color={RESULTAT} width={3} />}
            <Arrow3 a={[0, 0, 0]} b={[0, 1, 0]} color={OBJET} width={1.4} />
            <Arrow3 a={[0, 0, 0]} b={[0, 0, 1]} color="#8d99ab" width={0.9} />
            {im && <Arrow3 a={[0, 0, 0]} b={court(im, 1.5)} color={v.c(2)} width={1.6} />}
          </Relief>
        </div>
      );
    },
  },
  'borne-bord': {
    voir: [
      'La couleur donne $H$ : violet là où la surface est la plus plate, orange là où elle est la plus courbée. En bas, tes deux valeurs doivent prolonger la courbe à ses deux bouts.',
      'La borne vient de l’endroit le plus plat : le double de ta réponse doit passer sous toute la courbe, et la toucher.',
    ],
    Fig: ({ v }) => {
      const { A, b } = v.d;
      const e = 1.35 / Math.max(A, b);
      const H = (t: number) => {
        const w = Math.sqrt((A * Math.cos(t)) ** 2 + (b * Math.sin(t)) ** 2);
        return (A * b) / w ** 3 + b / (A * w);
      };
      const vals = suite(1e-6, Math.PI / 2, 60).map(H);
      const [mi, ma] = [Math.min(...vals), Math.max(...vals)];
      const c = graphe([0, 90], [1.15 * ma], { h: 210 });
      const la = v.n(1);
      return (
        <div>
          <Relief label="Ellipsoïde coloré par sa courbure moyenne." camera={[3.9, 2.8, 1.9]} labels={[nom('pole', [0, 0, b * e + 0.12], 'pôle', 'var(--text)'), nom('eq', [A * e + 0.12, 0, 0], 'équateur', 'var(--text)')]}>
            <ParamSurface f={(t, ph) => [A * e * Math.sin(t) * Math.cos(ph), A * e * Math.sin(t) * Math.sin(ph), b * e * Math.cos(t)]} u={[0, Math.PI, 60]} v={[0, 2 * Math.PI, 72]} color={OBJET} opacity={1} colorAt={(t) => melange(REPERE, RESULTAT, (H(Math.min(t, Math.PI - t) + 1e-6) - mi) / Math.max(1e-9, ma - mi))} deps={[A, b]} />
          </Relief>
          <Toile c={c} label="Courbure moyenne du pôle à l'équateur.">
            <Mesures c={c} pts={suite(8, 82, 20).map((d) => [d, H((d * Math.PI) / 180)])} color={OBJET} r={3.6} />
            {v.n(0, 0) !== null && <Pt c={c} p={[0, v.n(0, 0)!]} nom="pôle" color={v.c(0)} />}
            {v.n(0, 1) !== null && <Pt c={c} p={[90, v.n(0, 1)!]} nom="équateur" color={v.c(0)} dx={-10} />}
            {la !== null && <Haut c={c} y={2 * la} nom="2 × ta borne" color={v.c(1)} aGauche />}
          </Toile>
          <Legende items={[[OBJET, 'H, du pôle (0°) à l’équateur (90°)']]} />
        </div>
      );
    },
  },
};
